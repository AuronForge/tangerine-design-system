// HIST-19: o CSS compilado só usa semânticos e dois tokens de componente; sem loading, sem token por variante/estado, sem variável de movimento.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const css = await ler('../dist/button/button.styles.js');
const tokens = await ler('../../tokens/generated/tokens.json');
const tema = await ler('../../tokens/generated/theme-template.css');
const padrao = await ler('../../tokens/generated/tangerine.css');

test('CT-19.06: só há dois tokens de componente (--tg-button-radius e --tg-button-font-weight)', () => {
  const usados = new Set(css.match(/--tg-button-[a-z-]+/g));
  assert.deepEqual([...usados].sort(), ['--tg-button-font-weight', '--tg-button-radius']);
  assert.doesNotMatch(css, /--tg-button-(primary|secondary|tertiary)/);
});

test('CT-19.02: o modelo de tema lista os dois tokens de componente, apontando para semânticos', () => {
  assert.match(tema, /\/\* --tg-button-radius: var\(--tg-radius-md\); \*\//);
  assert.match(tema, /\/\* --tg-button-font-weight: var\(--tg-font-weight-medium\); \*\//);
  assert.equal(/^\s*--tg-button/m.test(tema), false, 'comentados, nunca ativos');
});

test('CT-19.07: não existe estado loading no Button', () => {
  assert.doesNotMatch(css, /loading/i);
});

test('CT-19.12 (HIST-36): cada cor usa os seus nove tokens de ação, sem reaproveitar os da secundária na terciária', () => {
  assert.match(padrao, /--tg-color-action-tertiary: /);
  for (const cor of ['primary', 'secondary', 'tertiary']) {
    for (const papel of ['', '-hover', '-pressed', '-text', '-text-pressed', '-border', '-background-hover', '-background-pressed']) {
      assert.match(css, new RegExp(`--tg-color-action-${cor}${papel}\\)`), `falta action-${cor}${papel} no CSS do Button`);
    }
    assert.match(css, new RegExp(`--tg-color-text-on-action-${cor}\\)`));
  }
  // A terciária tem tokens próprios: o bloco dela não aponta para os da secundária.
  const terciaria = css.match(/color='tertiary'\]\) \{[\s\S]*?\n  \}/)?.[0] ?? '';
  assert.ok(terciaria, 'bloco da cor terciária ausente');
  assert.doesNotMatch(terciaria, /action-secondary/);
  assert.doesNotMatch(css, /--tg-color-text-on-action\)/, 'o token antigo text-on-action não existe mais');
});

test('HIST-36: o anel de foco usa os tokens de largura e de recuo', () => {
  assert.match(css, /outline: var\(--tg-focus-ring-width, 2px\) solid var\(--tg-color-focus-ring\)/);
  assert.match(css, /outline-offset: var\(--tg-focus-ring-offset, 2px\)/);
});

test('CT-19.15/16: transição de 100 ms, 0 ms com movimento reduzido, e nenhuma variável de movimento no gerado', () => {
  assert.match(css, /background-color 100ms/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/);
  assert.doesNotMatch(padrao, /--tg-(motion|duration|easing|transition)/);
});

test('forced-colors: o outlined desabilitado também usa GrayText na borda (especificidade)', () => {
  assert.match(css, /forced-colors: active[\s\S]*?variant='outlined'\]:disabled\) button[\s\S]*?border-color: GrayText/);
});
