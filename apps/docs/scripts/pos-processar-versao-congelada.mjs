// HIST-46 (PR B, ADR-0020 item 7): pós-processamento do dist de uma versão congelada.
// Injeta uma faixa fixa e acessível (sem script) logo após <body> e <meta name="robots" content="noindex">
// antes de </head>. É idempotente: um HTML já processado sai igual.
// Uso: node apps/docs/scripts/pos-processar-versao-congelada.mjs <pasta-dist> --versao 0.2 --url https://tangerine-docs.pages.dev
// TEXTOS: pendentes de aprovação da UX Writer (pt, en e es). Não publicar sem aprovação.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MARCA = 'data-versao-congelada';

const TEXTOS = {
  pt: { titulo: 'Versão da documentação', aviso: (v) => `Você está vendo a versão ${v}.`, ir: 'Ir para a versão atual' },
  en: { titulo: 'Documentation version', aviso: (v) => `You are viewing version ${v}.`, ir: 'Go to the current version' },
  es: { titulo: 'Versión de la documentación', aviso: (v) => `Estás viendo la versión ${v}.`, ir: 'Ir a la versión actual' },
};

const escapar = (texto) => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function idioma(html) {
  const m = html.match(/<html[^>]*\slang="([^"]+)"/i);
  const codigo = (m?.[1] ?? 'pt').slice(0, 2).toLowerCase();
  return TEXTOS[codigo] ? codigo : 'pt';
}

/**
 * @param {string} html conteúdo de uma página
 * @param {{versao: string, url: string}} opcoes versão congelada (ex.: "0.2") e endereço da versão atual
 * @returns {string} HTML processado
 */
export function posProcessarHtml(html, { versao, url }) {
  if (html.includes(MARCA)) return html;
  const t = TEXTOS[idioma(html)];
  let saida = html;
  if (!/<meta[^>]+name="robots"/i.test(saida)) {
    saida = saida.replace(/<\/head>/i, '<meta name="robots" content="noindex"></head>');
  }
  const faixa = `<section ${MARCA} aria-label="${escapar(t.titulo)}" style="padding:.75rem 1rem;background:#fff4e5;color:#1f1f1f;border-top:2px solid #d9480f;font:14px/1.4 system-ui,sans-serif">` +
    `<p style="margin:0">${escapar(t.aviso(versao))} <a href="${escapar(url)}" style="color:#b3560a;text-decoration:underline">${escapar(t.ir)}</a></p></section>`;
  // A faixa vai logo no início do body, antes do cabeçalho (pedido da Acessibilidade, 29/12).
  saida = /<body[^>]*>/i.test(saida) ? saida.replace(/<body[^>]*>/i, (abre) => `${abre}${faixa}`) : `${faixa}${saida}`;
  return saida;
}

async function arquivosHtml(pasta) {
  const itens = await readdir(pasta, { withFileTypes: true });
  const achados = await Promise.all(itens.map((i) => {
    const caminho = join(pasta, i.name);
    if (i.isDirectory()) return arquivosHtml(caminho);
    return i.name.endsWith('.html') ? [caminho] : [];
  }));
  return achados.flat();
}

/** Aplica o pós-processamento em todos os .html de uma pasta. Devolve quantos arquivos mudaram. */
export async function posProcessarPasta(pasta, opcoes) {
  let mudados = 0;
  for (const arquivo of await arquivosHtml(pasta)) {
    const antes = await readFile(arquivo, 'utf8');
    const depois = posProcessarHtml(antes, opcoes);
    if (depois !== antes) {
      await writeFile(arquivo, depois);
      mudados += 1;
    }
  }
  return mudados;
}

async function main(argv) {
  const pasta = argv[0];
  const versao = argv[argv.indexOf('--versao') + 1];
  const url = argv[argv.indexOf('--url') + 1];
  if (!pasta || !versao || !url || versao.startsWith('--') || url.startsWith('--')) {
    console.error('Uso: node apps/docs/scripts/pos-processar-versao-congelada.mjs <pasta-dist> --versao 0.2 --url <https://...>');
    process.exit(2);
  }
  const mudados = await posProcessarPasta(resolve(pasta), { versao, url });
  console.log(`Versão ${versao}: ${mudados} página(s) processada(s).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  await main(process.argv.slice(2));
}
