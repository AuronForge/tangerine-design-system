/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/container.js';
import type { TgContainer } from '../src/container.js';

// HIST-51: regressão visual do Container por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

const caixa = (texto: string) => `<div style="border:1px solid var(--tg-color-border-divider);padding:4px">${texto}</div>`;
// O quadro tem 320 px: a variável reduz a largura máxima para a centralização aparecer.
const ESTADOS = [
  `<tg-container>${caixa('lg: margem de 16 px')}</tg-container>`,
  `<tg-container size="full">${caixa('full')}</tg-container>`,
  `<tg-container style="--tg-container-max-width: 200px">${caixa('200 px, centralizado')}</tg-container>`,
].join('');

describe.skipIf(!ligado)('HIST-51 regressão visual do <tg-container>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: larguras e margens`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:8px;padding:16px 0;width:320px;background:var(--tg-color-surface-raised);color:var(--tg-color-text-primary);font:14px/20px Geist';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgContainer>('tg-container')].map((c) => c.updateComplete));
        await document.fonts.load('400 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`container-tema-${tema}-${modo}`);
      });
    }
  }
});
