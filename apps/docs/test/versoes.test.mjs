// HIST-46 (PR A): seletor de versão da documentação. Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { PRODUCAO, PROXIMA, listaDeVersoes, rotasDasPaginas, urlCongelada } from '../src/lib/versoes.mjs';

const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const dist = (caminho) => fileURLToPath(new URL(`../dist${caminho}`, import.meta.url));
const lerHtml = (rota) => readFile(dist(`${rota}index.html`), 'utf8');
const versoes = JSON.parse(await readFile(dist('/versoes.json'), 'utf8'));
const rotas = JSON.parse(await readFile(dist('/rotas.json'), 'utf8'));

test('HIST-46: a lista traz a atual, a next e, da 0.2 em diante, as minors anteriores como congeladas', () => {
  const releases = [{ tag: 'v0.4.0-rc.1' }, { tag: 'v0.3.1' }, { tag: 'v0.3.0' }, { tag: 'v0.2.0' }, { tag: 'v0.1.0' }];
  assert.deepEqual(listaDeVersoes(releases), [
    { rotulo: '0.3', url: PRODUCAO, estado: 'atual' },
    { rotulo: 'next', url: PROXIMA, estado: 'proxima' },
    { rotulo: '0.2', url: urlCongelada(0, 2), estado: 'congelada' },
  ]);
  assert.equal(urlCongelada(0, 2), 'https://tangerine-docs-v0-2.pages.dev');
});

test('HIST-46: a 0.1 não vira versão congelada (só da 0.2 em diante) e sem release estável só há a next', () => {
  assert.deepEqual(listaDeVersoes([{ tag: 'v0.2.0' }, { tag: 'v0.1.0' }]).map((v) => v.rotulo), ['0.2', 'next']);
  assert.deepEqual(listaDeVersoes([{ tag: 'v0.2.0-rc.1' }]).map((v) => v.rotulo), ['next']);
});

test('HIST-46: rotasDasPaginas lista as páginas index.html como rotas e ignora a 404', () => {
  assert.deepEqual(rotasDasPaginas(['index.html', '404.html', 'componentes/button/index.html', 'en/index.html', '_astro/a.js']), ['/', '/componentes/button/', '/en/']);
});

test('HIST-46: o build gera versoes.json válido e rotas.json com as páginas publicadas', () => {
  assert.ok(Array.isArray(versoes) && versoes.length >= 2);
  for (const v of versoes) {
    assert.match(v.rotulo, /^(next|\d+\.\d+)$/);
    assert.match(v.url, /^https:\/\/[a-z0-9.-]+\.pages\.dev$/);
    assert.ok(['atual', 'proxima', 'congelada'].includes(v.estado));
  }
  assert.ok(rotas.includes('/componentes/button/') && rotas.includes('/en/componentes/button/') && rotas.includes('/es/componentes/button/'));
  assert.ok(!rotas.includes('/404/'));
});

test('HIST-46: _headers libera leitura entre domínios só de /versoes.json e /rotas.json', async () => {
  const texto = await readFile(dist('/_headers'), 'utf8');
  const caminhos = texto.split('\n').filter((l) => l.startsWith('/'));
  assert.deepEqual(caminhos, ['/versoes.json', '/rotas.json']);
  assert.ok(!/Allow-Methods:.*(POST|PUT|DELETE)/.test(texto));
});

for (const [rota, lista, aviso] of [
  ['/componentes/button/', 'Versões da documentação', 'Versão de validação, pode mudar até ser publicada.'],
  ['/en/componentes/button/', 'Documentation versions', 'Preview version, it may change until it is published.'],
  ['/es/componentes/button/', 'Versiones de la documentación', 'Versión de validación, puede cambiar hasta que se publique.'],
]) {
  test(`HIST-46 (CA 1, 4, 5): ${rota} tem o seletor com links só para endereços do versoes.json, a atual marcada e a next com aviso`, async () => {
    const html = await lerHtml(rota);
    const bloco = new RegExp(`<ul id="tg-versoes-lista" class="tg-versoes-lista" aria-label="${lista}"[^>]*>([\\s\\S]*?)</ul>`).exec(html)?.[1] ?? '';
    const links = [...bloco.matchAll(/<a href="([^"]+)"[^>]*data-base="([^"]+)"[^>]*>/g)];
    assert.equal(links.length, versoes.length);
    for (const [, href, base] of links) {
      assert.ok(versoes.some((v) => v.url === base), `${base} não está no versoes.json`);
      assert.equal(href, `${base}${rota}`);
    }
    assert.equal([...bloco.matchAll(/aria-current="true"/g)].length, 1);
    assert.match(bloco, /aria-current="true"[^>]*><span>0\.2<\/span>/);
    assert.ok(bloco.includes(aviso), 'a next não traz o aviso de validação');
  });
}

// Navegador: abrir e fechar, teclado, destino da outra versão e aviso.
let navegador;
let servidor;
let origem;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
before(async () => {
  const raiz = fileURLToPath(new URL('../dist', import.meta.url));
  servidor = createServer(async (req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      const alvo = join(raiz, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
      const conteudo = await readFile(alvo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(alvo)] ?? 'application/octet-stream' }).end(conteudo);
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

async function abrir(rota, largura = 1280, modo = 'light') {
  const contexto = await navegador.newContext({ viewport: { width: largura, height: 800 }, colorScheme: modo });
  // Os sites das outras versões não existem em teste: a rede externa é interceptada.
  await contexto.route(/^https:\/\/[a-z0-9.-]+\.pages\.dev\//, (rota_) => {
    const url = new URL(rota_.request().url());
    if (url.pathname === '/versoes.json') return rota_.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(versoes) });
    if (url.pathname === '/rotas.json' && url.hostname.startsWith('release.')) return rota_.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(['/', '/componentes/', '/componentes/button/']) });
    if (url.pathname === '/rotas.json') return rota_.fulfill({ status: 404, body: '' });
    return rota_.fulfill({ status: 200, contentType: 'text/html', body: `<title>${url.hostname}${url.pathname}${url.search}</title>` });
  });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}${rota}`);
  return { contexto, pagina };
}

test('HIST-46 (A11y): o botão abre e fecha a lista (aria-expanded), Esc fecha e devolve o foco, e a lista não usa role de menu', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  const botao = pagina.locator('button.tg-versao');
  const lista = pagina.locator('#tg-versoes-lista');
  assert.equal(await botao.getAttribute('aria-expanded'), 'false');
  assert.equal(await lista.isVisible(), false);
  await botao.click();
  assert.equal(await botao.getAttribute('aria-expanded'), 'true');
  assert.equal(await lista.isVisible(), true);
  assert.equal(await pagina.locator('[role="menu"], [role="menuitem"]').count(), 0);
  await pagina.keyboard.press('Tab');
  assert.equal(await pagina.evaluate(() => document.activeElement?.getAttribute('data-rotulo')), '0.2');
  await pagina.keyboard.press('Escape');
  assert.equal(await lista.isVisible(), false);
  assert.equal(await pagina.evaluate(() => document.activeElement?.classList.contains('tg-versao')), true);
  await contexto.close();
});

test('HIST-46: sair da lista com Tab fecha a lista, e clicar fora também', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  await pagina.locator('button.tg-versao').click();
  await pagina.keyboard.press('Tab');
  await pagina.keyboard.press('Tab');
  await pagina.keyboard.press('Tab');
  assert.equal(await pagina.locator('#tg-versoes-lista').isVisible(), false);
  await pagina.locator('button.tg-versao').click();
  await pagina.mouse.click(300, 500);
  assert.equal(await pagina.locator('#tg-versoes-lista').isVisible(), false);
  await contexto.close();
});

test('HIST-46 (CA 3): a mesma página, se existe na outra versão, é o destino; senão a entrada da seção, com o aviso', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  await pagina.locator('button.tg-versao').click();
  await pagina.locator('a[data-rotulo="next"]').click();
  await pagina.waitForURL(`${PROXIMA}/componentes/button/`);
  await contexto.close();

  const outra = await abrir('/componentes/switch/');
  await outra.pagina.locator('button.tg-versao').click();
  await outra.pagina.locator('a[data-rotulo="next"]').click();
  await outra.pagina.waitForURL(`${PROXIMA}/componentes/?aviso-versao=1`);
  await outra.contexto.close();
});

test('HIST-46: sem rotas.json na outra versão (versão antiga, sem seletor) o link segue para a mesma página', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  await contexto.route('https://release.tangerine-docs.pages.dev/rotas.json', (r) => r.fulfill({ status: 404, body: '' }));
  await pagina.locator('button.tg-versao').click();
  await pagina.locator('a[data-rotulo="next"]').click();
  await pagina.waitForURL(`${PROXIMA}/componentes/button/`);
  await contexto.close();
});

test('HIST-46 (CA 3): a página de entrada mostra o aviso com ?aviso-versao=1, no idioma da página, e limpa o parâmetro', async () => {
  for (const [rota, texto] of [
    ['/componentes/?aviso-versao=1', 'Esta página não existe na versão 0.2. Você está na página de entrada da seção.'],
    ['/en/componentes/?aviso-versao=1', 'This page does not exist in version 0.2. You are on the section entry page.'],
    ['/es/componentes/?aviso-versao=1', 'Esta página no existe en la versión 0.2. Estás en la página de entrada de la sección.'],
  ]) {
    const { contexto, pagina } = await abrir(rota);
    const aviso = pagina.locator('[data-aviso-versao]');
    assert.equal(await aviso.textContent(), texto);
    assert.equal(await aviso.getAttribute('role'), 'status');
    assert.ok(!pagina.url().includes('aviso-versao'), 'o parâmetro continua na URL');
    await contexto.close();
  }
  const { contexto, pagina } = await abrir('/componentes/');
  assert.equal(await pagina.locator('[data-aviso-versao]').isHidden(), true);
  await contexto.close();
});

for (const modo of ['light', 'dark']) {
  for (const largura of [1280, 420]) {
    test(`HIST-46: o seletor aberto passa no axe (${modo}, ${largura} px)`, async () => {
      const { contexto, pagina } = await abrir('/componentes/button/', largura, modo);
      if (largura < 960) await pagina.click('.tg-menu-botao');
      await pagina.locator('button.tg-versao').click();
      await pagina.addScriptTag({ content: axe });
      const v = await pagina.evaluate(async () => (await axe.run('header', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target).join(' | ')}`));
      assert.deepEqual(v, []);
      await contexto.close();
    });
  }
}

test('HIST-46 (PD): a versão da página tem o check, e no painel estreito versão, idioma e GitHub têm a mesma largura e altura', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 420);
  await pagina.click('.tg-menu-botao');
  const caixas = await pagina.evaluate(() => ['.tg-versoes > button', '.tg-opcoes starlight-lang-select select', '.tg-github-painel'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  assert.equal(new Set(caixas.map((c) => c.join('x'))).size, 1, JSON.stringify(caixas));
  await pagina.locator('button.tg-versao').click();
  const check = await pagina.evaluate(() => { const a = document.querySelector('.tg-versoes-lista a[aria-current="true"]'); const e = getComputedStyle(a, '::before'); return { conteudo: e.content, mascara: e.maskImage || e.webkitMaskImage }; });
  assert.notEqual(check.conteudo, 'none');
  assert.match(check.mascara, /svg/);
  await contexto.close();
});

test('HIST-46 (PD): hover e foco do botão e dos itens têm desenho próprio', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  const botao = pagina.locator('button.tg-versao');
  const antes = await botao.evaluate((e) => getComputedStyle(e).borderColor);
  await botao.hover();
  assert.notEqual(await botao.evaluate((e) => getComputedStyle(e).borderColor), antes);
  await botao.click();
  await pagina.keyboard.press('Tab');
  const foco = await pagina.evaluate(() => { const e = getComputedStyle(document.activeElement); return { contorno: e.outlineStyle, largura: e.outlineWidth }; });
  assert.deepEqual(foco, { contorno: 'solid', largura: '2px' });
  await contexto.close();
});

test('HIST-46 (PD): no painel estreito o seletor de idioma alinha à esquerda e à direita com as outras linhas', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 420);
  await pagina.click('.tg-menu-botao');
  const bordas = await pagina.evaluate(() => ['.tg-versoes > button', '.tg-opcoes starlight-lang-select select', '.tg-github-painel'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }));
  assert.equal(new Set(bordas.map((b) => b.join('-'))).size, 1, JSON.stringify(bordas));
  await contexto.close();
});

test('HIST-46 (QA): versoes.json malformado não troca a lista da build', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/');
  await contexto.route('https://tangerine-docs.pages.dev/versoes.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ rotulo: '0.9' }, { url: 'javascript:alert(1)', rotulo: 'x', estado: 'atual' }]) }));
  await pagina.reload();
  await pagina.waitForLoadState('networkidle');
  const hrefs = await pagina.locator('#tg-versoes-lista a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  assert.equal(hrefs.length, versoes.length);
  assert.ok(hrefs.every((h) => h.startsWith('https://') && !h.includes('undefined')), hrefs.join());
  await contexto.close();
});
