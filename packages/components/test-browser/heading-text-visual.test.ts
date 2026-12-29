/// <reference types="@vitest/browser-playwright" />
import { afterEach, beforeEach, describe, expect } from 'vitest';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import '../src/heading.js';
import '../src/text.js';
import { porTemaEModo } from './icon-quadro.js';
import { userEvent } from 'vitest/browser';

// HIST-29: regressão visual por pixel (quadro definido pela QA, 24/12). Mesmas regras do icon-visual.test.ts: só com TG_VISUAL=1
// (CI, Chromium) e referências geradas pelo workflow "atualizar-referencias-visuais", nunca na máquina local.
// Títulos de 1 a 6 sem `size` e textos em cada tamanho, com tom primário e secundário, mais o peso bold e a fonte mono.
const ligado = import.meta.env['TG_VISUAL'] === '1';
const estilo = 'display:grid;gap:8px;box-sizing:border-box;padding:16px;width:380px';
const html = `
  ${[1, 2, 3, 4, 5, 6].map((n) => `<tg-heading level="${n}">Título nível ${n}</tg-heading>`).join('')}
  ${['xs', 'sm', 'md', 'lg'].flatMap((t) => [`<tg-text size="${t}">Texto de corpo, linha de exemplo</tg-text>`, `<tg-text size="${t}" tone="secondary">Texto de corpo, linha de exemplo</tg-text>`]).join('')}
  <tg-text weight="bold">Texto em negrito</tg-text>
  <tg-text font="mono">Texto em fonte mono</tg-text>
`;

describe.skipIf(!ligado)('HIST-29 regressão visual de <tg-heading> e <tg-text>', () => {
  // A Geist e a Geist Mono carregam de verdade (parecer da PD, 24/12): sem elas a referência sairia com a fonte de reserva do runner.
  let fontes: HTMLStyleElement;
  beforeEach(async () => {
    fontes = document.createElement('style');
    fontes.textContent = fontsCss;
    document.head.append(fontes);
    await Promise.all([
      document.fonts.load('400 16px Geist'),
      document.fonts.load('600 16px Geist'),
      document.fonts.load('700 16px Geist'),
      document.fonts.load('400 16px "Geist Mono"'),
    ]);
    await document.fonts.ready;
    const carregadas = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
    expect(carregadas, 'Geist e Geist Mono precisam estar carregadas').toEqual(expect.arrayContaining(['Geist', 'Geist Mono']));
  });
  afterEach(() => fontes.remove());

  porTemaEModo('títulos e textos', { html, estilo }, async (quadro, chave) => {
    await Promise.all([...quadro.querySelectorAll('tg-heading, tg-text')].map((e) => (e as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot(`heading-text-${chave}`);
  });
});
