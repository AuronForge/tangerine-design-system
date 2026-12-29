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
  
  assert.doesNotMatch(svg, /<metadata|c2pa/);
});

test('os favicons são os arquivos oficiais da marca: quadrado tangerina #F28C28 com símbolo grafite #121619, e a versão de 4 gomos para 16 px', async () => {
  for (const arquivo of ['/favicon.svg', '/favicon-16.svg']) {
    const svg = await readFile(dist(arquivo), 'utf8');
    assert.match(svg, /<rect width="100" height="100" rx="25" fill="#F28C28"\/>/, `${arquivo}: sem o quadrado tangerina`);
    assert.match(svg, /<g fill="#121619">/, `${arquivo}: sem o símbolo grafite`);
    assert.doesNotMatch(svg, /prefers-color-scheme/, `${arquivo}: a marca não tem variante por esquema de cor`);
  }
  const gomos = async (arquivo) => (await readFile(dist(arquivo), 'utf8')).match(/<path/g).length;
  assert.ok((await gomos('/favicon-16.svg')) < (await gomos('/favicon.svg')), 'o de 16 px é a versão simplificada');
  for (const rota of ['/', '/en/', '/es/']) assert.match(await readFile(dist(`${rota}index.html`), 'utf8'), /<link[^>]*sizes="16x16"[^>]*>/, `${rota}: sem o ícone de 16 px`);
});
