// QA (#93): toda página aponta para /favicon.svg, que dava 404. Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const dist = (caminho) => fileURLToPath(new URL(`../dist${caminho}`, import.meta.url));

test('o favicon que as páginas citam existe no dist, nos três idiomas', async () => {
  for (const rota of ['/', '/en/', '/es/', '/componentes/button/']) {
    const html = await readFile(dist(`${rota}index.html`), 'utf8');
    const href = /<link rel="(?:shortcut )?icon"[^>]*href="([^"]+)"/.exec(html)?.[1];
    assert.ok(href, `${rota}: sem <link rel="icon">`);
    await access(dist(href), undefined).catch(() => assert.fail(`${rota}: ${href} não existe no dist`));
  }
});

test('o favicon é um SVG sem metadados embutidos', async () => {
  const svg = await readFile(dist('/favicon.svg'), 'utf8');
  assert.match(svg, /^<svg\b[^>]*viewBox="0 0 100 100"/);
  assert.doesNotMatch(svg, /<metadata|c2pa/);
});

test('o favicon muda com o esquema de cor do sistema: claro com placa grafite, escuro sem placa (PD, contraste 3:1 com a aba)', async () => {
  const svg = await readFile(dist('/favicon.svg'), 'utf8');
  assert.match(svg, /\.placa\{fill:#121619\}/, 'placa grafite no esquema claro');
  assert.match(svg, /\.simbolo\{fill:#F28C28\}/, 'símbolo laranja');
  assert.match(svg, /@media \(prefers-color-scheme:dark\)\{\.placa\{display:none\}\}/, 'sem placa no esquema escuro');
});
