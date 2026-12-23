// HIST-16: contrato dos globais e conteúdo do Storybook construído (CT-16.01 a CT-16.05).
// Depende do `build` do projeto (dist com index.json e o preview empacotado).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GLOBAIS, LANG_POR_LOCALE, NOMES_DE_IDIOMA } from '../src/globais.ts';

const dist = new URL('../dist/', import.meta.url);
const lerDist = (arquivo) => readFileSync(new URL(arquivo, dist), 'utf8');

test('CT-16.05: globais theme, mode e locale com os nomes e valores do contrato', () => {
  assert.deepEqual(Object.keys(GLOBAIS).sort(), ['locale', 'mode', 'theme']);
  assert.deepEqual(GLOBAIS.theme.valores, ['a', 'b']);
  assert.deepEqual(GLOBAIS.mode.valores, ['light', 'dark']);
  assert.deepEqual(GLOBAIS.locale.valores, ['pt', 'en', 'es']);
  assert.equal(GLOBAIS.locale.padrao, 'pt');
  assert.equal(GLOBAIS.theme.padrao, 'a');
  assert.equal(GLOBAIS.mode.padrao, 'light');
});

test('CT-16.01: o seletor mostra o nome próprio de cada idioma, com pt como padrão', () => {
  assert.deepEqual(NOMES_DE_IDIOMA, { pt: 'Português', en: 'English', es: 'Español' });
});

test('CT-16.02: cada idioma do seletor define o lang da story', () => {
  assert.deepEqual(LANG_POR_LOCALE, { pt: 'pt-BR', en: 'en', es: 'es' });
});

test('CT-16.01/05: o preview construído declara os três globais no seletor', () => {
  const preview = readFileSync(new URL('../.storybook/preview.ts', import.meta.url), 'utf8');
  for (const nome of ['theme', 'mode', 'locale']) assert.match(preview, new RegExp(`\\b${nome}:\\s*\\{\\s*\\n?\\s*description`));
  assert.match(preview, /initialGlobals/);
});

test('CT-16.03: nomes de stories e interface em inglês, sem tradução da ferramenta', () => {
  const indice = JSON.parse(lerDist('index.json'));
  const historias = Object.values(indice.entries).filter((e) => e.type === 'story');
  assert.ok(historias.length > 0, 'o índice do Storybook não tem stories');
  for (const historia of historias) assert.match(`${historia.title} ${historia.name}`, /^[\x20-\x7E]+$/, `nome fora do inglês: ${historia.title}`);
});

test('o build gera o iframe das stories e a página do Storybook', () => {
  assert.ok(lerDist('iframe.html').includes('<div id="storybook-root"'));
  assert.ok(lerDist('index.html').length > 0);
});
