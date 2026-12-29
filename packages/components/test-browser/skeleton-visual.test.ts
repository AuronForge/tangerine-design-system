/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { commands as comandos } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/skeleton.js';
import type { TgSkeleton } from '../src/skeleton.js';

// HIST-41: regressão visual do Skeleton por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente. Com movimento reduzido, o brilho some e a captura é estável.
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

const ESTADOS = `<tg-skeleton></tg-skeleton><tg-skeleton lines="3"></tg-skeleton>
  <tg-skeleton variant="rect" style="height:64px"></tg-skeleton>
  <tg-skeleton variant="rect" style="height:64px;--tg-skeleton-radius:16px"></tg-skeleton>
  <tg-skeleton variant="circle" style="width:48px"></tg-skeleton>`;

describe.skipIf(!ligado)('HIST-41 regressão visual do <tg-skeleton>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: linhas, retângulo e círculo`, async () => {
        await movimentoReduzido(true);
        const estilo = document.createElement('style');
        estilo.textContent = tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:16px;padding:24px;width:320px;background:var(--tg-color-surface)';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgSkeleton>('tg-skeleton')].map((c) => c.updateComplete));
        await expect(quadro).toMatchScreenshot(`skeleton-tema-${tema}-${modo}`);
      });
    }
  }
});
