/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/stack.js';
import type { TgStack } from '../src/stack.js';

// HIST-49: regressão visual do Stack por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

const ITENS = [1, 2, 3].map((n) => `<span style="border:1px solid var(--tg-color-border-divider);padding:4px">Item ${n}</span>`).join('');
const ESTADOS = [
  'gap="xl"', 'direction="row" gap="none"', 'direction="row" gap="sm" align="center"', 'direction="row" justify="between"',
  'direction="row" justify="end"', 'direction="row" justify="center"', 'align="start" gap="xs"', 'align="center" gap="xs"', 'align="end" gap="xs"',
].map((a) => `<tg-stack ${a}>${ITENS}</tg-stack>`).join('')
  + `<tg-stack direction="row" wrap style="width:150px">${ITENS}</tg-stack>`;

describe.skipIf(!ligado)('HIST-49 regressão visual do <tg-stack>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: direções, vãos e alinhamentos`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:8px;padding:16px;width:320px;background:var(--tg-color-surface-raised);color:var(--tg-color-text-primary);font:14px/20px Geist';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgStack>('tg-stack')].map((c) => c.updateComplete));
        await document.fonts.load('400 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`stack-tema-${tema}-${modo}`);
      });
    }
  }
});
