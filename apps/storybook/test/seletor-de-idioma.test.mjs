// HIST-16: contrato dos globais e conteúdo do Storybook construído (CT-16.01 a CT-16.05).
// Depende do `build` do projeto (dist com index.json e o preview empacotado).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { STORIES_DA_DOCUMENTACAO, idDaStory } from '@auronforge/tangerine-contrato-playground';
import { GLOBAIS, LANG_POR_LOCALE, NOMES_DE_IDIOMA, NOMES_DE_MODO, NOMES_DE_TEMA } from '@auronforge/tangerine-contrato-playground';

const dist = new URL('../dist/', import.meta.url);
const lerDist = (arquivo) => readFileSync(new URL(arquivo, dist), 'utf8');

test('CT-16.05: globais theme, mode e locale com os nomes e valores do contrato', () => {
  assert.deepEqual(Object.keys(GLOBAIS).sort(), ['locale', 'mode', 'theme']);
  assert.deepEqual(GLOBAIS.theme.valores, ['a', 'b']);
  assert.deepEqual(GLOBAIS.mode.valores, ['light', 'dark']);
  assert.deepEqual(GLOBAIS.locale.valores, ['pt', 'en', 'es']);
  assert.equal(GLOBAIS.locale.padrao, 'pt');
  assert.equal(GLOBAIS.theme.padrao, 'a');
  assert.equal(GLOBAIS.mode.padrao, 'light');
});

test('CT-16.01: o seletor mostra o nome próprio de cada idioma, com pt como padrão', () => {
  assert.deepEqual(NOMES_DE_IDIOMA, { pt: 'Português', en: 'English', es: 'Español' });
});

test('CT-16.02: cada idioma do seletor define o lang da story', () => {
  assert.deepEqual(LANG_POR_LOCALE, { pt: 'pt-BR', en: 'en', es: 'es' });
});

test('CT-16.01/05: o preview declara os três seletores na barra, com os itens derivados do contrato', () => {
  const preview = readFileSync(new URL('../.storybook/preview.ts', import.meta.url), 'utf8');
  assert.match(preview, /initialGlobals/);
  for (const nome of ['theme', 'mode', 'locale']) {
    assert.match(preview, new RegExp(`\\b${nome}:\\s*\\{[^}]*toolbar:\\s*\\{[^}]*items: GLOBAIS\\.${nome}\\.valores\\.map`), `seletor ${nome} sem toolbar derivada do contrato`);
  }
  assert.deepEqual(NOMES_DE_TEMA, { a: 'Theme A (default)', b: 'Theme B' });
  assert.deepEqual(NOMES_DE_MODO, { light: 'Light', dark: 'Dark' });
});

test('CT-16.03: nomes de stories e interface em inglês, sem tradução da ferramenta', () => {
  const indice = JSON.parse(lerDist('index.json'));
  const historias = Object.values(indice.entries).filter((e) => e.type === 'story');
  assert.ok(historias.length > 0, 'o índice do Storybook não tem stories');
  for (const historia of historias) assert.match(`${historia.title} ${historia.name}`, /^[\x20-\x7E]+$/, `nome fora do inglês: ${historia.title}`);
});

test('o build gera o iframe das stories e a página do Storybook', () => {
  assert.ok(lerDist('iframe.html').includes('<div id="storybook-root"'));
  assert.ok(lerDist('index.html').length > 0);
});

// CT-16.02 no navegador: troca o idioma com a story já aberta, pelo próprio seletor do Storybook.
// Usa o Chromium do Playwright (no CI) ou o apontado por TG_CHROMIUM.
test('CT-16.02: trocar o idioma no seletor muda o lang e o texto da story já aberta', async (t) => {
  const { createServer } = await import('node:http');
  const { extname, join } = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const { chromium } = await import('playwright');
  const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const raiz = fileURLToPath(dist);
  const servidor = createServer((req, res) => {
    const caminho = new URL(req.url, 'http://x').pathname;
    try {
      const corpo = readFileSync(join(raiz, caminho === '/' ? 'index.html' : caminho));
      res.writeHead(200, { 'content-type': tipos[extname(caminho)] ?? 'text/html' }).end(corpo);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  // O servidor fecha mesmo que o navegador não abra: sem isso, uma falha de lançamento deixaria o processo pendurado.
  let navegador;
  t.after(async () => {
    await navegador?.close();
    servidor.close();
  });
  navegador = await chromium.launch(process.env.TG_CHROMIUM ? { executablePath: process.env.TG_CHROMIUM, args: ['--no-sandbox'] } : {});
  const pagina = await navegador.newPage();
  const { port } = servidor.address();
  await pagina.goto(`http://127.0.0.1:${port}/index.html?path=/story/foundations-language-selector--internal-texts`);
  const quadro = pagina.frameLocator('#storybook-preview-iframe');
  const textoDaStory = () => quadro.locator('tg-demo-catalogo').evaluate((el) => el.shadowRoot.textContent);
  await quadro.locator('tg-demo-catalogo').waitFor();
  assert.match(await textoDaStory(), /Mostrar senha/);

  const abrirSeletor = () => pagina.getByRole('button', { name: /Language of the component texts/ }).click();
  await abrirSeletor();
  await pagina.getByText('Español', { exact: true }).click();
  await pagina.waitForFunction(() => document.querySelector('#storybook-preview-iframe')?.contentDocument?.documentElement.lang === 'es');
  await quadro.getByText('Mostrar contraseña').waitFor();
  assert.match(await textoDaStory(), /Mostrar contraseña/);

  // CT-16.03: com o idioma em espanhol, a interface do Storybook continua em inglês (DA-33).
  const rotulos = await pagina.evaluate(() => [...document.querySelectorAll('button[aria-label]')].map((e) => e.getAttribute('aria-label')));
  for (const nome of ['Settings', 'Collapse all', 'Reload story', 'Theme Theme A (default)', 'Color mode Light']) {
    assert.ok(rotulos.includes(nome), `rótulo da interface fora do inglês ou ausente: ${nome}`);
  }

  await abrirSeletor();
  await pagina.getByText('English', { exact: true }).click();
  await quadro.getByText('Show password').waitFor();
  assert.match(await textoDaStory(), /Show password/);

  // Os outros dois seletores também funcionam pela barra: modo escuro e tema B chegam à story.
  await pagina.getByRole('button', { name: 'Color mode Light', exact: true }).click();
  await pagina.getByText('Dark', { exact: true }).click();
  await pagina.waitForFunction(() => document.querySelector('#storybook-preview-iframe')?.contentDocument?.documentElement.dataset.tgMode === 'dark');
  await pagina.getByRole('button', { name: 'Theme Theme A (default)', exact: true }).click();
  await pagina.getByText('Theme B', { exact: true }).click();
  await pagina.waitForFunction(() => !!document.querySelector('#storybook-preview-iframe')?.contentDocument?.getElementById('tg-storybook-tema-b'));
});

test('as stories que a documentação liga existem no index.json (renomear uma story quebraria o link do playground)', () => {
  const indice = JSON.parse(lerDist('index.json'));
  for (const chave of Object.keys(STORIES_DA_DOCUMENTACAO)) {
    assert.ok(indice.entries[idDaStory(chave)], `story ${idDaStory(chave)} não existe no Storybook`);
  }
});
