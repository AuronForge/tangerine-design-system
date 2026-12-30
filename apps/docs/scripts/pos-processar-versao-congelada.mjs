// HIST-46 (PR B, ADR-0020 item 7): pós-processamento do dist de uma versão congelada.
// Injeta uma faixa fixa e acessível (sem script) logo após <body> e <meta name="robots" content="noindex">
// antes de </head>. É idempotente: um HTML já processado sai igual.
// Uso: node apps/docs/scripts/pos-processar-versao-congelada.mjs <pasta-dist> --versao 0.2 --url https://tangerine-docs.pages.dev
// TEXTOS: pendentes de aprovação da UX Writer (pt, en e es). Não publicar sem aprovação.
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rotasDasPaginas } from '../src/lib/versoes.mjs';

export const MARCA = 'data-versao-congelada';

const TEXTOS = {
  pt: { titulo: 'Versão da documentação', aviso: (v) => `Você está vendo a versão ${v}.`, ir: 'Ir para a versão atual', indice: 'Nesta versão, o índice "Nesta página" não aparece em telas menores.', ver: 'Veja a página na versão atual' },
  en: { titulo: 'Documentation version', aviso: (v) => `You are viewing version ${v}.`, ir: 'Go to the current version', indice: 'In this version, the "On this page" outline does not show on smaller screens.', ver: 'See this page in the current version' },
  es: { titulo: 'Versión de la documentación', aviso: (v) => `Estás viendo la versión ${v}.`, ir: 'Ir a la versión actual', indice: 'En esta versión, el índice "En esta página" no aparece en pantallas más pequeñas.', ver: 'Consulta la página en la versión actual' },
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
  // Faixa no fluxo, no topo; cabeçalho sticky com top 0, logo abaixo da faixa no topo da página e colado
  // ao topo ao rolar (decisão da PD e da Acessibilidade, 29/12). Assim nada cobre o título, a pesquisa nem o menu.
  // scroll-padding-top = altura do cabeçalho com folga (3,75 rem no celular, 4,25 rem a partir de 800 px): âncora e foco
  // por Tab não ficam cobertos pelo cabeçalho colado (WCAG 2.4.11, pedido da Acessibilidade).
  const estilo = '<style>header{position:sticky!important;top:0!important}html{scroll-padding-top:3.75rem}@media (min-width:50rem){html{scroll-padding-top:4.25rem}nav.sidebar{position:sticky!important;top:var(--sl-nav-height);height:calc(100vh - var(--sl-nav-height));align-self:flex-start;width:auto!important;margin-bottom:calc(var(--sl-nav-height) - 100vh)!important}.sidebar-pane{position:static!important;height:100%!important;max-height:none!important;top:auto!important}.right-sidebar{position:sticky!important;top:var(--sl-nav-height);height:calc(100vh - var(--sl-nav-height));margin-bottom:calc(var(--sl-nav-height) - 100vh)!important}}body>section:first-child{position:relative;z-index:1}@media (max-width:49.99rem){body>section:first-child p{padding-right:3.5rem}}[data-indice-oculto]{display:none}@media (max-width:71.99rem){.right-sidebar{display:none!important}[data-indice-oculto]{display:block}}</style>';
  const cabeca = `${/<meta[^>]+name="robots"/i.test(saida) ? '' : '<meta name="robots" content="noindex">'}${estilo}`;
  saida = saida.replace(/<\/head>/i, `${cabeca}</head>`);
  const faixa = `<section ${MARCA} aria-label="${escapar(t.titulo)}" style="padding:.75rem 1rem;background:#fff4e5;color:#1f1f1f;border-top:2px solid #d9480f;font:14px/1.4 system-ui,sans-serif">` +
    `<p style="margin:0">${escapar(t.aviso(versao))} <a href="${escapar(url)}" style="color:#b3560a;text-decoration:underline">${escapar(t.ir)}</a></p></section>`;
  // A faixa vai logo no início do body, antes do cabeçalho (pedido da Acessibilidade, 29/12).
  // Nota do índice oculto em telas estreitas: texto comum logo abaixo do título (decisão da PD, 29/12).
  const nota = `<p data-indice-oculto style="margin:1rem 0 0">${escapar(t.indice)} <a href="${escapar(url)}" style="color:#b3560a;text-decoration:underline">${escapar(t.ver)}</a>.</p>`;
  saida = /<\/h1>/i.test(saida) ? saida.replace(/<\/h1>/i, (fim) => `${fim}${nota}`) : saida;
  saida = /<body[^>]*>/i.test(saida) ? saida.replace(/<body[^>]*>/i, (abre) => `${abre}${faixa}`) : `${faixa}${saida}`;
  // Gaveta da navegação em telas estreitas (popover do Starlight): ao abrir, o foco vai ao primeiro item (WCAG 2.4.3).
  const foco = '<script>document.getElementById("starlight__sidebar")?.addEventListener("toggle",(e)=>{if(e.newState==="open")e.currentTarget.querySelector("a[href]")?.focus()});</script>';
  saida = saida.replace(/<\/body>/i, `${foco}</body>`);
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

/**
 * Pós-processamento completo de uma versão congelada: HTML (faixa e noindex), rotas.json (para o seletor
 * de outra versão saber se a página existe aqui) e _headers (CORS de leitura para rotas.json).
 * A tag antiga não tem nenhum dos dois (HIST-46 PR A veio depois), então eles são gerados aqui.
 */
export async function posProcessarDist(dist, { versao, url, cabecalhos }) {
  const mudados = await posProcessarPasta(dist, { versao, url });
  const arquivos = (await listarArquivos(dist)).map((a) => relative(dist, a).split(sep).join('/'));
  await writeFile(join(dist, 'rotas.json'), `${JSON.stringify(rotasDasPaginas(arquivos))}\n`);
  if (cabecalhos) await copyFile(cabecalhos, join(dist, '_headers'));
  return mudados;
}

async function listarArquivos(pasta) {
  const itens = await readdir(pasta, { withFileTypes: true });
  const achados = await Promise.all(itens.map((i) => {
    const caminho = join(pasta, i.name);
    return i.isDirectory() ? listarArquivos(caminho) : [caminho];
  }));
  return achados.flat();
}

async function main(argv) {
  const pasta = argv[0];
  const versao = argv[argv.indexOf('--versao') + 1];
  const url = argv[argv.indexOf('--url') + 1];
  if (!pasta || !versao || !url || versao.startsWith('--') || url.startsWith('--')) {
    console.error('Uso: node apps/docs/scripts/pos-processar-versao-congelada.mjs <pasta-dist> --versao 0.2 --url <https://...>');
    process.exit(2);
  }
  const cabecalhos = argv.includes('--cabecalhos') ? argv[argv.indexOf('--cabecalhos') + 1] : undefined;
  const mudados = await posProcessarDist(resolve(pasta), { versao, url, cabecalhos: cabecalhos && resolve(cabecalhos) });
  console.log(`Versão ${versao}: ${mudados} página(s) processada(s), rotas.json gerado${cabecalhos ? ' e _headers copiado' : ''}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  await main(process.argv.slice(2));
}
