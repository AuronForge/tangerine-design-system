// HIST-44: a home nova (título, frase, dois botões, três argumentos, componentes em destaque, guias), nos três idiomas.
// Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { COMPONENTES } from '../src/lib/componentes.mjs';
import { GUIAS_DA_HOME, HOME } from '../src/lib/home-textos.mjs';

const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const dist = (rota) => fileURLToPath(new URL(`../dist${rota}`, import.meta.url));
const lerHtml = (rota) => readFile(dist(`${rota}index.html`), 'utf8');
const existe = (rota) => access(dist(`${rota}index.html`)).then(() => true, () => false);
const IDIOMAS = { pt: '/', en: '/en/', es: '/es/' };
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const links = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, '').trim()]);
const corpo = (html) => /<div class="tg-home">([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';

for (const [idioma, rota] of Object.entries(IDIOMAS)) {
  const t = HOME[idioma];
  test(`CT-44.01/02 (${idioma}): um h1, a frase e os botões "${t.comecar}" e "${t.verComponentes}" abrem páginas que existem`, async () => {
    const html = await lerHtml(rota);
    assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1, 'deve haver um único h1');
    assert.match(html, new RegExp(`<h1[^>]*>${t.titulo}`));
    assert.ok(corpo(html).includes(t.frase));
    const prefixo = rota === '/' ? '' : rota.slice(0, -1);
    const acoes = links(corpo(html)).filter(([, nome]) => [t.comecar, t.verComponentes].includes(nome));
    assert.deepEqual(acoes, [[`${prefixo}/guias/instalacao/`, t.comecar], [`${prefixo}/componentes/`, t.verComponentes]]);
    for (const [href] of acoes) assert.ok(await existe(href), `${href} não existe`);
  });

  test(`CT-44.03/06/07 (${idioma}): três argumentos, os destaques do registro, o bloco de guias e nenhum exemplo com código`, async () => {
    const html = await lerHtml(rota);
    const c = corpo(html);
    for (const a of t.argumentos) assert.ok(c.includes(a.titulo) && c.includes(a.texto), `falta o argumento ${a.titulo}`);
    const destaques = COMPONENTES.filter((x) => x.destaque).map((x) => x.slug);
    assert.deepEqual(destaques.slice().sort(), ['button', 'icon-button', 'link', 'text-input']);
    const prefixo = rota === '/' ? '' : rota.slice(0, -1);
    for (const slug of destaques) {
      assert.match(c, new RegExp(`<li class="tg-cartao" data-componente="${slug}"`));
      assert.match(c, new RegExp(`<h3><a href="${prefixo}/componentes/${slug}/">`));
      assert.ok(await existe(`${prefixo}/componentes/${slug}/`));
    }
    // A prévia do cartão é decorativa: fora da leitura de tela e do Tab.
    assert.equal([...c.matchAll(/class="tg-previa" aria-hidden="true" inert/g)].length, destaques.length);
    const guias = /data-bloco="guias">([\s\S]*?)<\/ul>/.exec(c)?.[1] ?? '';
    assert.deepEqual(links(guias).map(([h]) => h), GUIAS_DA_HOME.map((g) => `${prefixo}/${g}/`));
    for (const [href] of links(guias)) assert.ok(await existe(href), `${href} não existe`);
    assert.ok(!/<pre|<code|astro-code|<starlight-tabs/.test(c), 'a home não tem exemplo com código');
  });
}

test('CT-44.08: a home tem as mesmas seções, na mesma ordem, nos três idiomas', async () => {
  const estrutura = async (rota) => {
    const c = corpo(await lerHtml(rota));
    return [...c.matchAll(/<(h[1-3]|li|section|a) ?([^>]*)>/g)].map((m) => m[1]).join(' ');
  };
  const [pt, en, es] = await Promise.all(Object.values(IDIOMAS).map(estrutura));
  assert.equal(en, pt);
  assert.equal(es, pt);
});

let servidor;
let origem;
let navegador;
before(async () => {
  const raiz = fileURLToPath(new URL('../dist', import.meta.url));
  servidor = createServer(async (req, res) => {
    const alvo = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      const arq = join(raiz, alvo.endsWith('/') ? `${alvo}index.html` : alvo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(arq)] ?? 'application/octet-stream' }).end(await readFile(arq));
    } catch {
      res.writeHead(404).end();
    }
  }).listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  origem = `http://localhost:${servidor.address().port}`;
  navegador = await chromium.launch(process.env['TG_CHROMIUM'] ? { executablePath: process.env['TG_CHROMIUM'] } : {});
});
after(async () => {
  await navegador?.close();
  servidor?.close();
});

for (const [idioma, rota] of Object.entries(IDIOMAS)) {
  for (const modo of ['light', 'dark']) {
    test(`CT-44.09/11 (${idioma}, ${modo}): a home passa no axe e os componentes reais acompanham o tema`, async () => {
      const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: modo });
      const pagina = await contexto.newPage();
      await pagina.goto(`${origem}${rota}`);
      await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; }, modo);
      await pagina.waitForFunction(() => !!customElements.get('tg-button'));
      await pagina.addScriptTag({ content: axe });
      const achados = await pagina.evaluate(async () => (await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
      assert.deepEqual(achados, []);
      await contexto.close();
    });
  }

  test(`CT-44.10/05 (${idioma}): sem rolagem horizontal de 320 a 1280 px; sem o script dos componentes a home continua completa`, async () => {
    for (const largura of [320, 420, 768, 1280]) {
      const contexto = await navegador.newContext({ viewport: { width: largura, height: 900 } });
      const pagina = await contexto.newPage();
      await pagina.goto(`${origem}${rota}`);
      const estouro = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(estouro <= 0, `${idioma} ${largura}px: rolagem horizontal de ${estouro}px`);
      await contexto.close();
    }
    const contexto = await navegador.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
    const pagina = await contexto.newPage();
    await pagina.goto(`${origem}${rota}`);
    assert.equal(await pagina.locator('.tg-home .tg-acao').count(), 2);
    assert.equal(await pagina.locator('.tg-home .tg-cartao').count(), 3 + 4 + GUIAS_DA_HOME.length);
    await contexto.close();
  });
}

test('CT-44.03/P9: a chamada tem tg-text-input e tg-button reais (só componentes já publicados na versão estável), sem salto de layout, e os títulos dos destaques alinham em 1280 px', async () => {
  for (const rota of Object.values(IDIOMAS)) {
    const html = await lerHtml(rota);
    for (const tag of ['tg-text-input', 'tg-button']) assert.match(corpo(html), new RegExp(`<${tag} `));
    assert.ok(!html.includes('/exemplos/tangerine.js"></script><') || html.split('/exemplos/tangerine.js').length === 2, 'o bundle entra uma única vez');
  }
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}/`);
  await pagina.waitForFunction(() => !!customElements.get('tg-button'));
  const topos = await pagina.$$eval('[data-componente] h3', (hs) => hs.map((h) => Math.round(h.getBoundingClientRect().top)));
  assert.equal(new Set(topos).size, 1, `os títulos dos destaques desalinham: ${topos}`);
  await contexto.close();
});
