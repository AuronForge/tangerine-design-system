// HIST-53: página do Password Input nas quatro abas e nos três idiomas, com API do manifesto, a part toggle e o exemplo ao vivo.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');

test('o catálogo en/es do tg-password-input cobre todo atributo, a part toggle e a variável CSS', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
  const el = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-password-input');
  const esperado = [...el.attributes.map((a) => a.name.replace(/-([a-z])/g, (_, c) => c.toUpperCase())), ...el.cssParts.map((p) => `part:${p.name}`), '--tg-field-radius'].sort();
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-password-input'][idioma]).sort(), esperado);
});

const PAGINAS = { pt: 'componentes/password-input', en: 'en/componentes/password-input', es: 'es/componentes/password-input' };
for (const [idioma, rota] of Object.entries(PAGINAS)) {
  test(`a página do Password Input em ${idioma} traz a API com a part toggle e o exemplo ao vivo com o playground`, async () => {
    const api = await ler(`../dist/${rota}/api/index.html`);
    assert.match(api, /data-api="atributos"/);
    assert.match(api, /toggle/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, /data-exemplo="password-input"[^>]*><tg-password-input /);
    assert.match(exemplos, /data-story="components-password-input--playground"/);
    assert.match(await ler(`../dist/${rota}/index.html`), /tg-password-input/);
  });
}
