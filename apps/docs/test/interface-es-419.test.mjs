// HIST-15: a interface do Starlight na /es/ fica em espanhol, mesmo com lang="es-419".
// O Starlight só remove sub-etiquetas de 2 letras, então "es-419" não acha "es" e cairia no português.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';

const distDoStarlight = path.dirname(fileURLToPath(import.meta.resolve('@astrojs/starlight/loaders')));
const esDoStarlight = (await import(pathToFileURL(path.join(distDoStarlight, 'translations/es.js')).href)).default;
const es419 = JSON.parse(await readFile(new URL('../src/content/i18n/es-419.json', import.meta.url), 'utf8'));
const dist = (rota) => readFile(new URL(`../dist${rota}index.html`, import.meta.url), 'utf8');

test('es-419 traz o mesmo dicionário em espanhol do Starlight, sem chave a mais nem a menos', () => {
  assert.deepEqual(es419, esDoStarlight);
});

test('a interface da /es/ está em espanhol e a da /en/ em inglês, não em português', async () => {
  const [es, en] = await Promise.all([dist('/es/fundamentos/cores/'), dist('/en/fundamentos/cores/')]);
  assert.match(es, /<html lang="es-419"/);
  for (const texto of [esDoStarlight['search.label'], esDoStarlight['skipLink.label'], esDoStarlight['themeSelect.accessibleLabel'], esDoStarlight['tableOfContents.onThisPage'], esDoStarlight['page.nextLink']]) {
    assert.ok(es.includes(texto), `/es/ sem "${texto}"`);
  }
  for (const texto of ['Pesquisar', 'Pular para o conteúdo', 'Nesta página', 'Próximo']) assert.ok(!es.includes(texto) && !en.includes(texto), `português na interface: "${texto}"`);
  for (const texto of ['Search', 'Skip to content', 'On this page']) assert.ok(en.includes(texto), `/en/ sem "${texto}"`);
});
