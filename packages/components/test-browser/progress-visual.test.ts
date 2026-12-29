/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { commands as comandos } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/progress.js';
import type { TgProgress } from '../src/progress.js';

// HIST-40: regressão visual do Progress por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente. Com movimento reduzido, o indeterminado fica parado e a captura é estável.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';
const movimentoReduzido = (ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)['movimentoReduzido']!(ativo);

const criados: HTMLElement[] = [];
afterEach(async () => {
  await movimentoReduzido(false);
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});

const linha = (atributos: string) => `<div style="display:flex;gap:16px;align-items:center">${['sm', 'md', 'lg'].map((s) => `<tg-progress label="Enviando" size="${s}" ${atributos}></tg-progress>`).join('')}</div>`;
const ESTADOS = ['', 'value="0"', 'value="40"', 'value="75"', 'value="100"'].map(linha).join('');

describe.skipIf(!ligado)('HIST-40 regressão visual do <tg-progress>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: tamanhos, indeterminado e valores`, async () => {
        await movimentoReduzido(true);
        const estilo = document.createElement('style');
        estilo.textContent = tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:16px;padding:24px;width:160px;background:var(--tg-color-surface)';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgProgress>('tg-progress')].map((c) => c.updateComplete));
        await expect(quadro).toMatchScreenshot(`progress-tema-${tema}-${modo}`);
      });
    }
  }
});
