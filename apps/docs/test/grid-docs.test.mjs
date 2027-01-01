// HIST-50: página do Grid nas quatro abas e nos três idiomas, com a API das duas tags e exemplo preenchido. Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('o catálogo en/es do Grid cobre todo atributo e o slot', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-grid'][idioma]).sort(), ['columns', 'gap', 'slot']);
    assert.deepEqual(Object.keys(DESCRICOES['tg-grid-item'][idioma]).sort(), ['slot', 'span']);
  }
});

const PAGINAS = { pt: 'componentes/grid', en: 'en/componentes/grid', es: 'es/componentes/grid' };
for (const [idioma, rota] of Object.entries(PAGINAS)) {
  test(`a página do Grid em ${idioma} traz a regra de tela menor, a API e o exemplo preenchido`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), /640 px/);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /tg-grid-item/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /data-exemplo="grid"[^>]*><tg-grid columns="3" gap="sm">\s*<tg-grid-item span="2">/);
    assert.match(exemplos, /data-story="components-grid--playground"/);
  });
}
