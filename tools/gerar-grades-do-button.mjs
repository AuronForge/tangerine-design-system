// Gera as grades de estados do Button da página de documentação (HIST-36), com o componente real e os tokens reais.
// Uma imagem por cor e modo, no tema padrão (A) e no tema B. Linhas: tamanhos; colunas: estados; blocos: tipos.
// Hover, pressionado e foco são forçados pelo DevTools (CSS.forcePseudoState), sem alterar o componente.
// Uso: node tools/gerar-grades-do-button.mjs   (precisa de apps/docs/public/exemplos/tangerine.js, gerado pelo build da docs)
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const saida = path.join(raiz, 'apps', 'docs', 'public', 'componentes', 'button');
const ARQUIVOS = {
  '/fonts.css': 'packages/tokens/fonts/fonts.css',
  '/fonts/Geist-latin.woff2': 'packages/tokens/fonts/Geist-latin.woff2',
  '/tangerine.css': 'packages/tokens/generated/tangerine.css',
  '/tema-b.css': 'packages/tokens/test/fixtures/tema-b.css',
  '/tangerine.js': 'apps/docs/public/exemplos/tangerine.js',
};
const TIPO_DO_ARQUIVO = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.html': 'text/html;charset=utf-8' };

const CORES = [
  { id: 'primary', arquivo: 'primaria', nome: { pt: 'primária' } },
  { id: 'secondary', arquivo: 'secundaria', nome: { pt: 'secundária' } },
  { id: 'tertiary', arquivo: 'terciaria', nome: { pt: 'terciária' } },
];
const TIPOS = ['filled', 'outlined', 'text'];
const TAMANHOS = ['sm', 'md', 'lg'];
const ESTADOS = ['default', 'hover', 'pressed', 'focus', 'disabled'];
const FORCADO = { hover: ['hover'], pressed: ['hover', 'active'], focus: ['focus-visible'] };
const MODOS = { light: 'Claro', dark: 'Escuro' };

function pagina({ cor, modo, tema }) {
  const titulo = `Cor ${cor.nome.pt} · ${tema === 'b' ? 'Tema B' : 'Tema A'} · ${MODOS[modo]}`;
  const blocos = TIPOS.map(
    (tipo) => `<section><h2>${tipo}</h2><div class="g"><span></span>${ESTADOS.map((e) => `<b>${e}</b>`).join('')}
${TAMANHOS.map((t) => `<b class="l">${t}</b>${ESTADOS.map((e) => `<div><tg-button color="${cor.id}" variant="${tipo}" size="${t}" label="Rótulo" data-estado="${e}" ${e === 'disabled' ? 'disabled' : ''}></tg-button></div>`).join('')}`).join('\n')}
</div></section>`,
  ).join('\n');
  return `<!doctype html><html lang="pt-BR" data-tg-mode="${modo}"><meta charset="utf-8">
<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/tangerine.css">${tema === 'b' ? '<link rel="stylesheet" href="/tema-b.css">' : ''}
<style>
body{margin:0;padding:32px 32px 24px;width:856px;background:var(--tg-color-surface);color:var(--tg-color-text-primary);font-family:var(--tg-font-family-text),system-ui,sans-serif}
h1{font-size:28px;margin:0 0 12px}p{margin:0 0 24px;color:var(--tg-color-text-secondary);font-size:15px}
h2{font-size:20px;margin:24px 0 8px}.g{display:grid;grid-template-columns:48px repeat(5,1fr);align-items:center;row-gap:20px}
.g b{font-weight:500;font-size:15px}.g .l{font-size:15px}.g div{padding:6px}
</style><script type="module" src="/tangerine.js"></script>
<h1>${titulo}</h1><p>Linhas: tamanhos sm (32 px, padding 12), md (40 px, padding 16), lg (48 px, padding 24). Colunas: estados.</p>
${blocos}</html>`;
}

// As páginas ficam em memória, indexadas por número: nada vindo da URL entra no HTML (evita XSS refletido).
const paginas = [];
const servidor = createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  try {
    const indice = /^\/pagina\/(\d+)$/.exec(url)?.[1];
    const corpo = indice !== undefined ? pagina(paginas[Number(indice)]) : await readFile(path.join(raiz, ARQUIVOS[url] ?? '__ausente__'));
    res.setHeader('content-type', TIPO_DO_ARQUIVO[path.extname(url)] ?? 'text/html;charset=utf-8');
    res.end(corpo);
  } catch {
    res.statusCode = 404;
    res.end('não encontrado');
  }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;

const navegador = await chromium.launch(process.env.TG_CHROMIUM ? { executablePath: process.env.TG_CHROMIUM } : {});
await mkdir(saida, { recursive: true });
const trabalhos = [
  ...CORES.flatMap((cor) => Object.keys(MODOS).map((modo) => ({ cor, modo, tema: 'a', arquivo: `grade-${cor.arquivo}-${modo === 'light' ? 'claro' : 'escuro'}.png` }))),
  ...CORES.flatMap((cor) => Object.keys(MODOS).map((modo) => ({ cor, modo, tema: 'b', arquivo: `grade-tema-b-${cor.arquivo}-${modo === 'light' ? 'claro' : 'escuro'}.png` }))),
];
for (const trabalho of trabalhos) {
  const numero = paginas.push(trabalho) - 1;
  const pag = await navegador.newPage({ viewport: { width: 920, height: 900 }, deviceScaleFactor: 2 });
  await pag.goto(`${base}/pagina/${numero}`);
  await pag.evaluate(() => Promise.all([customElements.whenDefined('tg-button'), document.fonts.load('500 16px Geist')]));
  await pag.evaluate(() => Promise.all([...document.querySelectorAll('tg-button')].map((b) => b.updateComplete)));
  await pag.evaluate(() => document.fonts.ready);
  const cdp = await pag.context().newCDPSession(pag);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
  for (const estado of Object.keys(FORCADO)) {
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: `tg-button[data-estado="${estado}"]` });
    for (const id of nodeIds) {
      const { node } = await cdp.send('DOM.describeNode', { nodeId: id, depth: -1, pierce: true });
      const botao = node.shadowRoots?.[0]?.children?.find((f) => f.nodeName === 'BUTTON');
      const { nodeIds: [interno] } = await cdp.send('DOM.pushNodesByBackendIdsToFrontend', { backendNodeIds: [botao.backendNodeId] });
      await cdp.send('CSS.forcePseudoState', { nodeId: interno, forcedPseudoClasses: FORCADO[estado] });
    }
  }
  await new Promise((ok) => setTimeout(ok, 300)); // a transição de 100 ms termina
  const png = await pag.screenshot({ fullPage: true, animations: 'disabled' });
  await writeFile(path.join(saida, trabalho.arquivo), png);
  await pag.close();
  console.log('gerado', trabalho.arquivo);
}
await navegador.close();
servidor.close();
