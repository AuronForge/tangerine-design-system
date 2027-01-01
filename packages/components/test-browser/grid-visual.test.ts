/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/grid.js';
import type { TgGrid } from '../src/grid.js';

// HIST-50: regressão visual do Grid por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

const celula = (n: number, span = 1) => `<tg-grid-item span="${span}" style="border:1px solid var(--tg-color-border-divider);padding:4px">${n}</tg-grid-item>`;
const itens = (quantos: number) => Array.from({ length: quantos }, (_, i) => celula(i + 1)).join('');
const ESTADOS = [
  `<tg-grid>${itens(12)}</tg-grid>`,
  `<tg-grid columns="3">${itens(6)}</tg-grid>`,
  `<tg-grid columns="4" gap="none">${itens(4)}</tg-grid>`,
  `<tg-grid columns="2" gap="xl">${itens(4)}</tg-grid>`,
  `<tg-grid columns="6" gap="xs">${celula(1, 4)}${celula(2, 2)}${celula(3, 3)}${celula(4, 3)}${celula(5, 12)}</tg-grid>`,
].join('');

describe.skipIf(!ligado)('HIST-50 regressão visual do <tg-grid>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: colunas, spans e vãos`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:8px;padding:16px;width:320px;background:var(--tg-color-surface-raised);color:var(--tg-color-text-primary);font:14px/20px Geist';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgGrid>('tg-grid')].map((c) => c.updateComplete));
        await document.fonts.load('400 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`grid-tema-${tema}-${modo}`);
      });
    }
  }
});
