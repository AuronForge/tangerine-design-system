// HIST-28, CA6: página de Ícones (lista gerada do conjunto, busca, desenho sob demanda, marcas só em texto, axe e tamanho).
// Os nomes esperados vêm do índice gerado pelo tangerine-icons. Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const indice = JSON.parse(await readFile(new URL('../../../packages/icons/indice/icones.json', import.meta.url), 'utf8'));
const ROTAS = { pt: '/componentes/icones/', en: '/en/componentes/icones/', es: '/es/componentes/icones/' };
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const LIMITE_DA_PAGINA = 1_500_000;

let navegador;
let servidor;
let origem;

before(async () => {
  // Os desenhos são módulos carregados por import(), que o navegador recusa em file://.
  servidor = createServer(async (pedido, resposta) => {
    const rota = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
    const arquivo = path.join(dist, rota.endsWith('/') ? `${rota}index.html` : rota);
    try {
      const corpo = await readFile(arquivo);
      resposta.writeHead(200, { 'content-type': TIPOS[path.extname(arquivo)] ?? 'application/octet-stream' }).end(corpo);
    } catch {
      resposta.writeHead(404).end();
    }
  });
  await new Promise((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  origem = `http://127.0.0.1:${servidor.address().port}`;
  navegador = await chromium.launch(process.env['TG_CHROMIUM'] ? { executablePath: process.env['TG_CHROMIUM'] } : {});
});
after(async () => {
  await navegador?.close();
  servidor?.close();
});

async function abrir(rota, opcoes = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 }, ...opcoes });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}${rota}`);
  return pagina;
}
const visiveis = (pagina, estilo) => pagina.locator(`[data-icones="${estilo}"] li:visible`).evaluateAll((itens) => itens.map((i) => i.dataset.nome));
async function buscar(pagina, termo) {
  await pagina.locator('#busca-de-icones').fill(termo);
  await pagina.locator('[data-status]:not(:empty)').waitFor();
}

for (const [idioma, rota] of Object.entries(ROTAS)) {
  test(`CT-28.17 (${idioma}): a página lista todos os ícones do conjunto, por estilo, com a exportação e o módulo de cada um`, async () => {
    const html = await readFile(path.join(dist, rota, 'index.html'), 'utf8');
    const itens = [...html.matchAll(/<li data-nome="([^"]+)"[^>]*><strong>([^<]+)<\/strong><code>([^<]+)<\/code><code>([^<]+)<\/code><\/li>/g)].map(([, , nome, exportacao, modulo]) => `${nome} ${exportacao} ${modulo}`);
    assert.equal(itens.length, indice.length);
    assert.deepEqual(itens.sort(), indice.map((i) => `${i.nome} ${i.exportacao} ${i.modulo}`).sort());
  });

  test(`CT-28.18 (${idioma}): sem violação crítica ou séria no axe, nos modos claro e escuro, com os desenhos na tela`, async () => {
    for (const colorScheme of ['light', 'dark']) {
      const pagina = await abrir(rota, { colorScheme });
      await pagina.locator('[data-icones="solid"] li').first().scrollIntoViewIfNeeded();
      await pagina.locator('[data-icones="solid"] li tg-icon svg').first().waitFor();
      await pagina.addScriptTag({ content: axe });
      const graves = await pagina.evaluate(async () => (await globalThis.axe.run()).violations.filter((v) => ['critical', 'serious'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 200)}`));
      assert.deepEqual(graves, [], colorScheme);
      await pagina.context().close();
    }
  });
}

test('CT-28.18: todo desenho da lista é decorativo e fica oculto para leitores de tela', async () => {
  const pagina = await abrir(ROTAS.pt);
  await pagina.locator('[data-icones="regular"]').scrollIntoViewIfNeeded();
  await pagina.locator('[data-icones="regular"] li tg-icon svg').first().waitFor();
  const ocultos = await pagina.locator('[data-icones] tg-icon').evaluateAll((icones) => icones.map((i) => i.getAttribute('aria-hidden')));
  assert.ok(ocultos.length > 0);
  assert.ok(ocultos.every((v) => v === 'true'));
  await pagina.context().close();
});

test('os desenhos são carregados sob demanda: só os ícones perto da tela são pedidos, e nenhum aparece sem registro', async () => {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
  const pagina = await contexto.newPage();
  const pedidos = [];
  const avisos = [];
  pagina.on('request', (p) => p.url().includes('/exemplos/icones/') && pedidos.push(p.url()));
  pagina.on('console', (m) => ['warning', 'error'].includes(m.type()) && avisos.push(m.text()));
  await pagina.goto(`${origem}${ROTAS.pt}`);
  await pagina.locator('[data-icones="solid"] li').first().scrollIntoViewIfNeeded();
  await pagina.locator('[data-icones="solid"] li tg-icon svg').first().waitFor();
  assert.ok(pedidos.length > 0 && pedidos.length <= 48, `${pedidos.length} pedidos`);
  assert.deepEqual(avisos.filter((a) => a.includes('tangerine')), []);
  await contexto.close();
});

test('CT-28.25: nenhuma marca é desenhada nem publicada como arquivo no site, mesmo com a lista na tela e na busca', async () => {
  const pagina = await abrir(ROTAS.pt);
  await buscar(pagina, 'github');
  assert.ok((await visiveis(pagina, 'brands')).includes('brands-github'));
  await pagina.locator('[data-icones="brands"]').scrollIntoViewIfNeeded();
  await pagina.waitForLoadState('networkidle');
  assert.equal(await pagina.locator('[data-icones="brands"] :is(tg-icon, svg, img)').count(), 0);
  await pagina.context().close();
  await assert.rejects(readFile(path.join(dist, 'exemplos/icones/brands/github.js')), { code: 'ENOENT' });
});

test('a busca acha pelo nome e pelo alias, em qualquer ordem de palavras, e anuncia a contagem', async () => {
  const pagina = await abrir(ROTAS.pt);
  const status = pagina.locator('[data-status]');
  assert.equal(await status.getAttribute('role'), 'status');

  await buscar(pagina, 'Times');
  assert.ok((await visiveis(pagina, 'solid')).includes('xmark'), 'alias "times" leva a xmark');

  await pagina.locator('#busca-de-icones').fill('slash eye');
  await pagina.waitForFunction(() => !document.querySelector('[data-icones="solid"] li[data-nome="xmark"]').checkVisibility());
  const esperados = indice.filter((i) => ['slash', 'eye'].every((p) => `${i.nome} ${i.aliases.join(' ')}`.includes(p)));
  assert.deepEqual(await visiveis(pagina, 'solid'), esperados.filter((i) => i.estilo === 'solid').map((i) => i.nome).sort());
  assert.equal(await status.textContent(), `${esperados.length} ícones encontrados`);

  await pagina.locator('#busca-de-icones').fill('$&zzz');
  await pagina.waitForFunction(() => document.querySelector('[data-status]').textContent.startsWith('Nenhum'));
  assert.equal(await status.textContent(), 'Nenhum ícone encontrado para "$&zzz". Tente outro nome.');

  await pagina.locator('#busca-de-icones').fill('');
  await pagina.waitForFunction(() => document.querySelector('[data-status]').textContent === '');
  assert.equal((await visiveis(pagina, 'solid')).length, 48);
  await pagina.context().close();
});

test('"Mostrar mais" revela o próximo lote e leva o foco ao primeiro ícone novo, também pelo teclado', async () => {
  const pagina = await abrir(ROTAS.pt);
  assert.equal((await visiveis(pagina, 'solid')).length, 48);
  await pagina.getByRole('button', { name: 'Mostrar mais (Sólido)' }).press('Enter');
  const nomes = await visiveis(pagina, 'solid');
  assert.equal(nomes.length, 96);
  assert.equal(await pagina.evaluate(() => document.activeElement.dataset.nome), nomes[48]);
  await pagina.context().close();
});

test('depois de "Mostrar mais", o item focado perde o tabindex="-1" quando o foco sai dele', async () => {
  const pagina = await abrir(ROTAS.pt);
  await pagina.getByRole('button', { name: 'Mostrar mais (Sólido)' }).press('Enter');
  const alvo = pagina.locator('[data-icones="solid"] li:focus');
  assert.equal(await alvo.getAttribute('tabindex'), '-1');
  await pagina.locator('#busca-de-icones').focus();
  assert.equal(await pagina.locator('[data-icones] li[tabindex]').count(), 0);
  await pagina.context().close();
});

test('WCAG 3.1.2: nas páginas pt e es os exemplos em inglês da dica da busca têm lang="en"; na página en não há marcação', async () => {
  for (const idioma of ['pt', 'es']) {
    const pagina = await abrir(ROTAS[idioma]);
    const exemplos = await pagina.locator('#dica-da-busca-de-icones [lang="en"]').allTextContents();
    assert.deepEqual(exemplos, ['user', 'arrow'], idioma);
    await pagina.context().close();
  }
  const pagina = await abrir(ROTAS.en);
  assert.equal(await pagina.locator('#dica-da-busca-de-icones [lang]').count(), 0);
  await pagina.context().close();
});

test('sem JavaScript, a lista inteira aparece e o campo de busca, que não funcionaria, fica oculto', async () => {
  const pagina = await abrir(ROTAS.pt, { javaScriptEnabled: false });
  assert.equal(await pagina.locator('[data-icones] li:visible').count(), indice.length);
  assert.equal(await pagina.locator('#busca-de-icones').isVisible(), false);
  await pagina.context().close();
});

test('os textos da busca seguem o idioma da página', async () => {
  for (const [idioma, rotulo, contagem, mais] of [
    ['en', 'Search icons', /^\d+ icons found$/, 'Show more (Solid)'],
    ['es', 'Buscar íconos', /^\d+ íconos encontrados$/, 'Mostrar más (Sólido)'],
  ]) {
    const pagina = await abrir(ROTAS[idioma]);
    assert.equal(await pagina.getByRole('button', { name: mais }).count(), 1, idioma);
    await pagina.getByLabel(rotulo, { exact: true }).fill('arrow');
    await pagina.locator('[data-status]:not(:empty)').waitFor();
    assert.match(await pagina.locator('[data-status]').textContent(), contagem);
    await pagina.context().close();
  }
});

test('orçamento: HTML e JavaScript da página, com os desenhos do primeiro lote, somam no máximo 1,5 MB sem compressão', async () => {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
  const pagina = await contexto.newPage();
  const corpos = [];
  // Só o que a página serve: a lista de versões do cabeçalho (HIST-46) vem de outro domínio e não conta no orçamento.
  pagina.on('response', (r) => r.url().startsWith(origem) && /html|javascript/.test(r.headers()['content-type'] ?? '') && corpos.push(r.body()));
  await pagina.goto(`${origem}${ROTAS.pt}`);
  for (const estilo of ['solid', 'regular', 'brands']) await pagina.locator(`[data-icones="${estilo}"] [data-mais]`).scrollIntoViewIfNeeded();
  await pagina.waitForLoadState('networkidle');
  const total = (await Promise.all(corpos)).reduce((soma, corpo) => soma + corpo.length, 0);
  assert.ok(total > 0 && total <= LIMITE_DA_PAGINA, `${total} bytes`);
  console.log(`Página de Ícones: ${total} bytes de HTML e JavaScript`);
  await contexto.close();
});

test('o catálogo en/es da API cobre toda propriedade, part e variável CSS do tg-icon', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const manifesto = JSON.parse(await readFile(new URL('../../../packages/components/dist/custom-elements.json', import.meta.url), 'utf8'));
  const icone = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-icon');
  const itens = [...icone.attributes.map((a) => a.fieldName), ...icone.cssParts.map((p) => `part:${p.name}`), ...icone.cssProperties.map((c) => c.name)].sort();
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-icon'][idioma]).sort(), itens, idioma);
});
