/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/progress.js';
import type { TgProgress } from '../src/progress.js';

// HIST-40 (CT-40.08, CA 5): contraste computado do indicador contra a superfície e contra o trilho, por tema (A e B) e modo: 3:1 (WCAG 1.4.11).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});
function luminancia(cor: string): number {
  const m = cor.match(/[\d.]+/g)!.map(Number) as [number, number, number];
  const [r, g, b] = m.slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const razao = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const token = (nome: string) => {
  const sonda = document.createElement('span');
  sonda.style.color = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  document.body.append(sonda);
  const cor = getComputedStyle(sonda).color;
  sonda.remove();
  return cor;
};

for (const [tema, css] of Object.entries(TEMAS)) {
  for (const modo of MODOS) {
    describe(`HIST-40 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      it('o indicador usa action-primary e passa em 3:1 contra a superfície e contra o trilho', async () => {
        const estilo = document.createElement('style');
        estilo.textContent = tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const el = document.createElement('tg-progress') as TgProgress;
        el.label = 'Enviando';
        el.value = 40;
        document.body.append(el);
        criados.push(estilo, el);
        await el.updateComplete;
        const cor = (parte: string) => getComputedStyle(el.shadowRoot!.querySelector(`[part=${parte}]`)!).stroke;
        expect(cor('indicator')).toBe(token('--tg-color-action-primary'));
        expect(cor('track')).toBe(token('--tg-color-border-divider'));
        expect(razao(cor('indicator'), token('--tg-color-surface'))).toBeGreaterThanOrEqual(3);
        expect(razao(cor('indicator'), cor('track'))).toBeGreaterThanOrEqual(3);
      });
    });
  }
}
