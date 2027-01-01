// HIST-49 (CT-49.12): página do Stack nas quatro abas e nos três idiomas, com API do manifesto e exemplo preenchido.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('CT-49.12: o catálogo en/es do tg-stack cobre todo atributo e o slot', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-stack'][idioma]).sort(), ['align', 'direction', 'gap', 'justify', 'slot', 'wrap']);
});

const PAGINAS = { pt: 'componentes/stack', en: 'en/componentes/stack', es: 'es/componentes/stack' };
for (const [idioma, rota] of Object.entries(PAGINAS)) {
  test(`CT-49.12: a página do Stack em ${idioma} traz API e exemplo preenchido`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), /wrap/);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /data-api="atributos"/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /<div class="tg-exemplo-vivo not-content"[^>]*data-exemplo="stack"[^>]*><tg-stack gap="sm">\s*<tg-box padding="sm" surface="subtle">Tangerine 1<\/tg-box>/);
    assert.match(exemplos, /data-story="components-stack--playground"/);
  });
}
