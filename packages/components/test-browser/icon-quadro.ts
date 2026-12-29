/// <reference types="vite/client" />
import { afterEach, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/icon.js';

// Apoio dos testes do <tg-icon> por tema (A e B) e modo (claro e escuro): icon-axe.test.ts e icon-visual.test.ts.
export const TAMANHOS = ['sm', 'md', 'lg'] as const;

const TEMAS = { a: '', b: temaB } as const;
const MODOS = { light: 'claro', dark: 'escuro' } as const;

/** Um teste por tema e modo, com o quadro já montado no tema. */
export function porTemaEModo(titulo: string, montar: { html: string; estilo?: string }, conferir: (quadro: HTMLElement, chave: string) => Promise<void>): void {
  const criados: HTMLElement[] = [];
  afterEach(() => {
    criados.splice(0).forEach((c) => c.remove());
    document.documentElement.removeAttribute('data-tg-mode');
    document.body.style.background = '';
  });
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const [modo, nome] of Object.entries(MODOS)) {
      it(`tema ${tema.toUpperCase()}, modo ${nome}: ${titulo}`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = `color:var(--tg-color-text-primary);background:var(--tg-color-surface);${montar.estilo ?? ''}`;
        quadro.innerHTML = montar.html;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll('tg-icon')].map((i) => i.updateComplete));
        await conferir(quadro, `tema-${tema}-${modo}`);
      });
    }
  }
}
