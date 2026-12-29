// HIST-42: cabeçalho e rodapé da documentação. Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { lerReleases } from '../src/lib/releases.mjs';
import { versaoDoCabecalho } from '../src/lib/versao.mjs';

const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const arquivo = (rota) => fileURLToPath(new URL(`../dist${rota}index.html`, import.meta.url));
const ler = (rota) => readFile(arquivo(rota), 'utf8');
const IDIOMAS = [
  ['/componentes/button/', ['Guias', 'Fundamentos', 'Componentes', 'Temas'], 'Rodapé', ['Changelog', 'Contribuição', 'Licenças', 'Playground'], 'Versão'],
  ['/en/componentes/button/', ['Guides', 'Fundamentals', 'Components', 'Themes'], 'Footer', ['Changelog', 'Contributing', 'Licenses', 'Playground'], 'Version'],
  ['/es/componentes/button/', ['Guías', 'Fundamentos', 'Componentes', 'Temas'], 'Pie de página', ['Changelog', 'Contribución', 'Licencias', 'Playground'], 'Versión'],
];
const textoDe = (trecho) => trecho.replace(/<[^>]+>/g, '').trim();
// O <nav> do menu principal (primeiro <nav> com aria-label "Seções do site" (menuSecoes) dentro do cabeçalho).
const menu = (html) => /<nav class="tg-menu"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';

for (const [rota, itens, rotuloRodape, linksRodape, palavraVersao] of IDIOMAS) {
  test(`HIST-42: ${rota} tem o menu na ordem Guias, Fundamentos, Componentes e Temas, a busca fora do menu e o link do GitHub`, async () => {
    const html = await ler(rota);
    const links = [...menu(html).matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)].map((m) => textoDe(m[1]));
    assert.deepEqual(links, itens);
    assert.ok(!menu(html).includes('data-open-modal'), 'a busca está dentro do <nav> do menu');
    assert.match(html, /<div class="tg-busca" role="search">[\s\S]*?data-open-modal/);
    assert.match(html, /href="https:\/\/github\.com\/AuronForge\/tangerine-design-system"/);
  });

  test(`HIST-42: ${rota} marca a seção atual com aria-current e leva a marca à home do idioma`, async () => {
    const html = await ler(rota);
    const atuais = [...menu(html).matchAll(/<a [^>]*aria-current="page"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => textoDe(m[1]));
    assert.deepEqual(atuais, [itens[2]]);
    const home = rota.startsWith('/en/') ? '/en/' : rota.startsWith('/es/') ? '/es/' : '/';
    assert.match(html, new RegExp(`<a href="${home.replace(/.$/, "")}/?" class="tg-titulo"[^>]*aria-label="Tangerine, `));
  });

  test(`HIST-42: o rodapé de ${rota} traz Changelog, Contribuição, Licenças e Playground no idioma da página`, async () => {
    const html = await ler(rota);
    const nav = new RegExp(`<nav class="tg-rodape-links" aria-label="${rotuloRodape}">([\\s\\S]*?)</nav>`).exec(html)?.[1] ?? '';
    assert.deepEqual([...nav.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)].map((m) => textoDe(m[1])), linksRodape);
  });

  test(`HIST-42: a versão no cabeçalho de ${rota} é a da última release estável, no botão do seletor de versão`, async () => {
    const esperado = versaoDoCabecalho(await lerReleases());
    const html = await ler(rota);
    assert.match(html, new RegExp(`<button [^>]*class="tg-pilula tg-versao"[^>]*><span aria-hidden="true">${esperado}</span><span class="tg-so-leitor">${palavraVersao} ${esperado.slice(1)}, `));
    assert.ok(!/<(span|button)[^>]*tg-versao[^>]*aria-label/.test(html), 'aria-label no seletor de versão (o nome vem do texto)');
  });
}

test('HIST-42: a versão ignora pré-lançamentos e devolve vazio sem release estável', () => {
  assert.equal(versaoDoCabecalho([{ tag: 'v0.3.0-rc.1' }, { tag: 'v0.2.1' }, { tag: 'v0.1.0' }]), 'v0.2');
  assert.equal(versaoDoCabecalho([{ tag: 'v0.3.0-rc.1' }]), '');
  assert.equal(versaoDoCabecalho([]), '');
});

test('HIST-42: PUBLIC_VERSAO_DOCS vence a leitura das releases (build congelado de versão antiga) e valor inválido é ignorado', () => {
  const releases = [{ tag: 'v0.3.0' }, { tag: 'v0.2.1' }];
  assert.equal(versaoDoCabecalho(releases, '0.2'), 'v0.2');
  assert.equal(versaoDoCabecalho(releases, 'v0.1.4'), 'v0.1');
  assert.equal(versaoDoCabecalho([], '0.2'), 'v0.2');
  for (const ruim of ['', '  ', 'latest', 'next', '0', undefined]) assert.equal(versaoDoCabecalho(releases, ruim), 'v0.3', String(ruim));
});

test('HIST-42: "Temas" marca a página tema-a-mao, e não "Guias"', async () => {
  const html = await ler('/guias/tema-a-mao/');
  assert.deepEqual([...menu(html).matchAll(/<a [^>]*aria-current="page"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => textoDe(m[1])), ['Temas']);
});

// Navegador: axe com o painel fechado e aberto, nos dois modos, e o teclado do painel.
// O `dist` usa caminhos absolutos (`/_astro/...`): para o CSS e o script valerem, ele é servido por HTTP, não por file://.
let navegador;
let servidor;
let origem;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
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

async function abrir(rota, largura) {
  const contexto = await navegador.newContext({ viewport: { width: largura, height: 800 } });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}${rota}`);
  await pagina.addScriptTag({ content: axe });
  return { contexto, pagina };
}
const violacoes = (pagina) => pagina.evaluate(async () => (await axe.run('header', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));

for (const modo of ['light', 'dark']) {
  test(`HIST-42: o cabeçalho largo passa no axe no modo ${modo}`, async () => {
    const { contexto, pagina } = await abrir('/componentes/button/', 1280);
    await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; }, modo);
    assert.deepEqual(await violacoes(pagina), []);
    await contexto.close();
  });

  test(`HIST-42: o painel estreito, fechado e aberto, passa no axe no modo ${modo}`, async () => {
    const { contexto, pagina } = await abrir('/componentes/button/', 420);
    await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; }, modo);
    assert.deepEqual(await violacoes(pagina), [], 'fechado');
    await pagina.click('.tg-menu-botao');
    assert.deepEqual(await violacoes(pagina), [], 'aberto');
    await contexto.close();
  });
}

test('HIST-42 (CA 6): em tela estreita o menu recolhe num botão; Esc fecha e devolve o foco; o foco vai ao primeiro link ao abrir', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 420);
  const botao = pagina.locator('.tg-menu-botao');
  assert.equal(await pagina.locator('.tg-menu a').first().isVisible(), false, 'menu visível antes de abrir');
  assert.equal(await botao.getAttribute('aria-expanded'), 'false');
  assert.equal(await botao.getAttribute('aria-controls'), 'tg-painel');
  const nome = await botao.getAttribute('aria-label');
  assert.equal(nome, 'Seções do site');
  assert.equal(await pagina.locator('#tg-painel').getAttribute('hidden') !== null, true, 'painel fechado precisa estar hidden (fora da árvore de acessibilidade)');
  await botao.focus();
  await pagina.keyboard.press('Enter');
  assert.equal(await botao.getAttribute('aria-expanded'), 'true');
  assert.equal(await botao.getAttribute('aria-label'), nome, 'o nome do botão não muda com o estado');
  assert.equal(await pagina.locator('#tg-painel').getAttribute('hidden'), null);
  assert.equal(await pagina.evaluate(() => document.activeElement?.textContent?.trim()), 'Guias');
  assert.equal(await pagina.locator('.tg-menu a').first().isVisible(), true);
  await pagina.keyboard.press('Escape');
  assert.equal(await botao.getAttribute('aria-expanded'), 'false');
  assert.equal(await pagina.evaluate(() => document.activeElement?.classList.contains('tg-menu-botao')), true);
  assert.equal(await pagina.locator('.tg-menu a').first().isVisible(), false);
  assert.equal(await pagina.locator('#tg-painel').getAttribute('hidden') !== null, true);
  await contexto.close();
});

test('HIST-42 (A11y): no painel estreito a ordem de Tab é a ordem visual (menu, busca, versão, idioma, GitHub)', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 420);
  await pagina.click('.tg-menu-botao');
  const caixas = await pagina.evaluate(() => {
    const y = (seletor) => document.querySelector(seletor).getBoundingClientRect().top;
    return { menu: y('.tg-menu'), busca: y('.tg-busca'), opcoes: y('.tg-opcoes') };
  });
  assert.ok(caixas.menu < caixas.busca && caixas.busca < caixas.opcoes, JSON.stringify(caixas));
  const ordem = await pagina.evaluate(() => [...document.querySelectorAll('#tg-painel a, #tg-painel button, #tg-painel select')].filter((e) => e.offsetParent).map((e) => e.matches('[data-open-modal]') ? 'busca' : e.tagName.toLowerCase()));
  assert.equal(ordem.indexOf('busca') > ordem.indexOf('a'), true, 'a busca vem depois dos links no DOM');
  await contexto.close();
});

test('HIST-42 (A11y): o botão de versão não usa aria-label e a versão não aparece duas vezes para o leitor de tela', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 1280);
  const r = await pagina.evaluate(() => { const e = document.querySelector('.tg-versao'); return { aria: e.hasAttribute('aria-label'), oculto: e.firstElementChild.getAttribute('aria-hidden'), leitor: e.querySelector('.tg-so-leitor').textContent }; });
  assert.deepEqual(r, { aria: false, oculto: 'true', leitor: 'Versão 0.2, escolher versão' });
  await contexto.close();
});

test('HIST-42 (CA 5): o botão de modo alterna claro e escuro, guarda a escolha e troca o nome acessível', async () => {
  const { contexto, pagina } = await abrir('/componentes/button/', 1280);
  const botao = pagina.locator('.tg-cab tg-modo-botao button');
  await pagina.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  assert.equal(await botao.getAttribute('aria-label'), 'Mudar para o tema escuro');
  await botao.click();
  assert.equal(await pagina.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert.equal(await pagina.evaluate(() => document.documentElement.dataset.tgMode), 'dark');
  assert.equal(await pagina.evaluate(() => localStorage.getItem('starlight-theme')), 'dark');
  assert.equal(await botao.getAttribute('aria-label'), 'Mudar para o tema claro');
  await contexto.close();
});

test('HIST-42 (CA 4): o seletor de idioma continua levando à mesma página no outro idioma', async () => {
  const html = await ler('/componentes/button/');
  assert.match(html, /<starlight-lang-select>[\s\S]*?<option value="\/en\/componentes\/button\/"/);
  assert.match(html, /<option value="\/es\/componentes\/button\/"/);
});

// HIST-59 (Acessibilidade, WCAG 2.4.3): o foco vai ao primeiro item ao abrir a gaveta, volta ao botão ao fechar e não escapa para o conteúdo atrás dela.
for (const [rota, primeiro] of [['/componentes/button/', 'Guias'], ['/en/componentes/button/', 'Guides'], ['/es/componentes/button/', 'Guías']]) {
  for (const [como, opcoes] of [['teclado', {}], ['toque no celular', { isMobile: true, hasTouch: true }]]) {
    test(`HIST-59: a 375 px (${como}), ${rota.split('/')[1] === 'en' ? 'en' : rota.split('/')[1] === 'es' ? 'es' : 'pt'}: o foco vai ao primeiro item ao abrir, fica na gaveta e volta ao botão ao fechar`, async () => {
      const contexto = await navegador.newContext({ viewport: { width: 375, height: 700 }, ...opcoes });
      const pagina = await contexto.newPage();
      await pagina.goto(`${origem}${rota}`);
      const botao = pagina.locator('.tg-menu-botao');
      const ativo = () => pagina.evaluate(() => { const e = document.activeElement; return e?.textContent?.trim() || e?.className || e?.tagName; });
      if (como === 'teclado') { await botao.focus(); await pagina.keyboard.press('Enter'); } else await botao.tap();
      assert.equal(await ativo(), primeiro, 'ao abrir, o foco vai ao primeiro item');
      // Tab repetido não sai da gaveta (CA 3): cada foco fica dentro de #tg-painel ou do botão que a controla.
      for (let i = 0; i < 12; i += 1) {
        await pagina.keyboard.press('Tab');
        const dentro = await pagina.evaluate(() => !!document.activeElement?.closest('#tg-painel, .tg-menu-botao'));
        assert.ok(dentro, `Tab ${i + 1} saiu da gaveta para ${await ativo()}`);
      }
      for (let i = 0; i < 12; i += 1) {
        await pagina.keyboard.press('Shift+Tab');
        const dentro = await pagina.evaluate(() => !!document.activeElement?.closest('#tg-painel, .tg-menu-botao'));
        assert.ok(dentro, `Shift+Tab ${i + 1} saiu da gaveta para ${await ativo()}`);
      }
      await pagina.keyboard.press('Escape');
      assert.equal(await pagina.evaluate(() => document.activeElement?.classList.contains('tg-menu-botao')), true, 'Esc devolve o foco ao botão');
      if (como === 'teclado') await pagina.keyboard.press('Enter'); else await botao.tap();
      assert.equal(await ativo(), primeiro, 'reabrir leva o foco ao primeiro item de novo');
      await botao.focus();
      await pagina.keyboard.press('Enter');
      assert.equal(await botao.getAttribute('aria-expanded'), 'false', 'o botão fecha a gaveta');
      assert.equal(await pagina.evaluate(() => document.activeElement?.classList.contains('tg-menu-botao')), true, 'fechar pelo botão deixa o foco nele');
      await contexto.close();
    });
  }
}

test('HIST-59 (QA): com a gaveta aberta, o Esc na busca fecha só o diálogo e a gaveta continua aberta e utilizável', async () => {
  const contexto = await navegador.newContext({ viewport: { width: 375, height: 700 } });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}/componentes/button/`);
  await pagina.click('.tg-menu-botao');
  await pagina.click('.tg-painel button[data-open-modal]');
  await pagina.waitForSelector('dialog[open]');
  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector('dialog[open]', { state: 'detached' }).catch(() => {});
  assert.equal(await pagina.locator('dialog[open]').count(), 0, 'o diálogo fecha com Esc');
  assert.equal(await pagina.locator('.tg-menu-botao').getAttribute('aria-expanded'), 'true', 'a gaveta continua aberta');
  assert.equal(await pagina.evaluate(() => getComputedStyle(document.body).overflow !== 'hidden' || !document.documentElement.hasAttribute('data-scroll-locked')), true, 'a página não fica travada');
  await pagina.keyboard.press('Escape');
  assert.equal(await pagina.locator('.tg-menu-botao').getAttribute('aria-expanded'), 'false', 'um segundo Esc fecha a gaveta');
  await contexto.close();
});
