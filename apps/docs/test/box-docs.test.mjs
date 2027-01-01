// HIST-48 (CT-48.11 e CT-48.15): página do Box nas quatro abas e nos três idiomas, com API do manifesto e a diferença para a Surface.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('CT-48.11: o catálogo en/es do tg-box cobre todo atributo e o slot', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-box'][idioma]).sort(), ['padding', 'slot', 'surface']);
});

const PAGINAS = { pt: ['componentes/box', /Box ou Surface/], en: ['en/componentes/box', /Box or Surface/], es: ['es/componentes/box', /Box o Surface/] };
for (const [idioma, [rota, diferenca]] of Object.entries(PAGINAS)) {
  test(`CT-48.11/15: a página do Box em ${idioma} traz API, exemplo preenchido e a diferença para a Surface`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), diferenca);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /data-api="atributos"/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /<div class="tg-exemplo-vivo not-content"[^>]*data-exemplo="box"[^>]*><tg-box padding="md" surface="subtle">Tangerine<\/tg-box>/);
    assert.match(exemplos, /data-story="components-box--playground"/);
  });
}
