// CT-20.01 a CT-20.03: o adaptador React é gerado do manifesto, bate com a API e não cria evento próprio.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TgButton as ElementoTgButton } from '@auronforge/tangerine-components';
import { TgButton, TgPasswordInput, TgTextInput } from '../dist/index.js';
import { ELEMENTOS_TANGERINE } from '../dist/generated/elementos.js';


const raizRepo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const gerador = path.join(raizRepo, 'tools/gerar-adaptadores.mjs');
const manifesto = JSON.parse(await readFile(new URL(import.meta.resolve('@auronforge/tangerine-components/custom-elements.json')), 'utf8'));
const classe = manifesto.modules.flatMap((m) => m.declarations).find((d) => d.customElement);
const esperadas = classe.members.filter((m) => m.kind === 'field' && m.privacy === 'public' && !m.static && m.attribute);
/** Roda o gerador em modo de verificação; `manifestoAlternativo` simula um manifesto diferente. */
const verificar = (manifestoAlternativo) =>
  spawnSync('node', [gerador, '--verificar'], { encoding: 'utf8', env: { ...process.env, ...(manifestoAlternativo ? { TG_MANIFESTO: manifestoAlternativo } : {}) } });

test('CT-20.01: os arquivos gerados estão em dia com o manifesto', async () => {
  const r = verificar();
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
});

test('CT-20.03: o teste de build detecta um wrapper desatualizado (manifesto com propriedade nova)', async () => {
  const copia = structuredClone(manifesto);
  copia.modules.flatMap((m) => m.declarations).find((d) => d.customElement).members.push({ kind: 'field', name: 'novaProp', privacy: 'public', attribute: 'nova-prop' });
  const arquivo = path.join(await mkdtemp(path.join(os.tmpdir(), 'tangerine-manifesto-')), 'custom-elements.json');
  await writeFile(arquivo, JSON.stringify(copia));
  const r = verificar(arquivo);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /desatualizados/);
});

test('CT-20.02: a API do adaptador bate com o manifesto e com a classe do elemento', () => {
  const meta = ELEMENTOS_TANGERINE.find((e) => e.tag === 'tg-button');
  assert.deepEqual(ELEMENTOS_TANGERINE.map((e) => e.tag), ['tg-badge', 'tg-box', 'tg-button', 'tg-checkbox', 'tg-checkbox-group', 'tg-chip', 'tg-container', 'tg-grid', 'tg-grid-item', 'tg-heading', 'tg-icon', 'tg-icon-button', 'tg-link', 'tg-password-input', 'tg-progress', 'tg-radio', 'tg-radio-group', 'tg-skeleton', 'tg-stack', 'tg-surface', 'tg-switch', 'tg-text', 'tg-text-input']);
  assert.equal(meta.tag, 'tg-button');
  assert.deepEqual([...meta.propriedades], esperadas.map((p) => p.name));
  assert.deepEqual([...meta.atributos], esperadas.map((p) => p.attribute));
  assert.deepEqual([...meta.slots], classe.slots.map((x) => x.name));
  assert.deepEqual([...meta.partes], classe.cssParts.map((x) => x.name));
  const declaradas = [...ElementoTgButton.elementProperties.keys()].filter((k) => typeof k === 'string').sort();
  assert.deepEqual(declaradas, [...meta.propriedades].sort());
});

test('CT-20.02: o Button não declara evento e o adaptador não cria nenhum', () => {
  assert.ok(!classe.events || classe.events.length === 0);
  const config = Object.keys(TgButton).concat(Object.keys(TgButton.defaultProps ?? {}));
  assert.ok(!config.some((c) => /^on[A-Z]/.test(c)));
});

test('CT-20.01: no servidor o adaptador renderiza a tag (as propriedades entram no cliente; ver test-browser)', () => {
  const html = renderToStaticMarkup(React.createElement(TgButton, { label: 'Salvar' }));
  assert.match(html, /^<tg-button/);
});

test('HIST-32: o TgTextInput renderiza a tag no servidor com value e sem erro (campo controlado, DA-47b)', () => {
  const html = renderToStaticMarkup(React.createElement(TgTextInput, { label: 'Nome', value: 'Ana', onInput: () => undefined }));
  assert.match(html, /^<tg-text-input/);
});

test('HIST-53: o TgPasswordInput renderiza a tag no servidor sem erro e sem refletir o valor em atributo', () => {
  const html = renderToStaticMarkup(React.createElement(TgPasswordInput, { label: 'Senha', value: 'segredo', onInput: () => undefined }));
  assert.match(html, /^<tg-password-input/);
  assert.doesNotMatch(html, /value="segredo"/);
});
