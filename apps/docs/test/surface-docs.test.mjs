// HIST-52 (CT-52.11 e CT-52.15): página da Surface nas quatro abas e nos três idiomas, com API do manifesto e a diferença para o Box.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('CT-52.11: o catálogo en/es do tg-surface cobre todo atributo, o slot e a variável CSS', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-surface'][idioma]).sort(), ['--tg-surface-radius', 'elevation', 'padding', 'slot', 'surface']);
});

const PAGINAS = { pt: ['componentes/surface', /Box ou Surface/], en: ['en/componentes/surface', /Box or Surface/], es: ['es/componentes/surface', /Box o Surface/] };
for (const [idioma, [rota, diferenca]] of Object.entries(PAGINAS)) {
  test(`CT-52.11/15: a página da Surface em ${idioma} traz API, exemplo preenchido e a diferença para o Box`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), diferenca);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /data-api="atributos"/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /<div class="tg-exemplo-vivo not-content"[^>]*data-exemplo="surface"[^>]*><tg-surface surface="raised" elevation="low" padding="md">Tangerine<\/tg-surface>/);
    assert.match(exemplos, /data-story="components-surface--playground"/);
  });
}
