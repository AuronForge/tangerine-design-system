/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/surface.js';
import type { TgSurface } from '../src/surface.js';

// HIST-52: regressão visual do Surface por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

const ESTADOS = ['none', 'low', 'high'].flatMap((e) => ['none', 'raised', 'subtle'].map((f) => `<tg-surface elevation="${e}" surface="${f}">elevation ${e}, surface ${f}</tg-surface>`)).join('')
  + '<tg-surface padding="none" surface="raised">padding none</tg-surface><tg-surface padding="xl" surface="raised">padding xl</tg-surface>';

describe.skipIf(!ligado)('HIST-52 regressão visual do <tg-surface>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: elevações, fundos e espaçamentos`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:8px;padding:16px;width:360px;background:var(--tg-color-surface);color:var(--tg-color-text-primary);font:14px/20px Geist';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgSurface>('tg-surface')].map((c) => c.updateComplete));
        await document.fonts.load('400 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`surface-tema-${tema}-${modo}`);
      });
    }
  }
});
