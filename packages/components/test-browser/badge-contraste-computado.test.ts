/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/badge.js';
import type { TgBadge } from '../src/badge.js';

// HIST-38 (CT-38.11, CA 4): contraste computado do texto contra o fundo das quatro cores, por tema (A e B) e modo: 4,5:1.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const COR = { primary: ['--tg-color-action-primary', '--tg-color-text-on-action-primary'], secondary: ['--tg-color-action-secondary', '--tg-color-text-on-action-secondary'], tertiary: ['--tg-color-action-tertiary', '--tg-color-text-on-action-tertiary'], neutral: ['--tg-color-surface-subtle', '--tg-color-text-primary'] } as const;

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
    describe(`HIST-38 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      for (const [cor, [fundo, texto]] of Object.entries(COR)) {
        it(`${cor}: usa os tokens do contrato e o texto passa em 4,5:1`, async () => {
          const estilo = document.createElement('style');
          estilo.textContent = tokensCss + css;
          document.head.append(estilo);
          document.documentElement.setAttribute('data-tg-mode', modo);
          const el = document.createElement('tg-badge') as TgBadge;
          el.setAttribute('label', 'Novo');
          el.setAttribute('color', cor);
          document.body.append(el);
          criados.push(estilo, el);
          await el.updateComplete;
          const e = getComputedStyle(el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!);
          expect(e.backgroundColor).toBe(token(fundo!));
          expect(e.color).toBe(token(texto!));
          expect(razao(e.color, e.backgroundColor)).toBeGreaterThanOrEqual(4.5);
        });
      }
      for (const cor of Object.keys(COR)) {
        it(`ponto ${cor}: passa em 3:1 contra a superfície (WCAG 1.4.11)`, async () => {
          const estilo = document.createElement('style');
          estilo.textContent = tokensCss + css;
          document.head.append(estilo);
          document.documentElement.setAttribute('data-tg-mode', modo);
          const el = document.createElement('tg-badge') as TgBadge;
          el.setAttribute('color', cor);
          el.setAttribute('accessible-label', 'Há novidades');
          document.body.append(el);
          criados.push(estilo, el);
          await el.updateComplete;
          const e = getComputedStyle(el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!);
          expect(razao(e.backgroundColor, token('--tg-color-surface'))).toBeGreaterThanOrEqual(3);
        });
      }
    });
  }
}
