// HIST-51: página do Container nas quatro abas e nos três idiomas, com a API e o exemplo preenchido. Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('o catálogo en/es do Container cobre o atributo, o slot e a propriedade CSS', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-container'][idioma]).sort(), ['--tg-container-max-width', 'size', 'slot']);
  }
});

const PAGINAS = { pt: 'componentes/container', en: 'en/componentes/container', es: 'es/componentes/container' };
for (const [idioma, rota] of Object.entries(PAGINAS)) {
  test(`a página do Container em ${idioma} traz a margem, a API e o exemplo preenchido`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), /992 px/);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /--tg-container-max-width/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /data-exemplo="container"[^>]*><tg-container size="sm">\s*<tg-box/);
    assert.match(exemplos, /data-story="components-container--playground"/);
  });
}
