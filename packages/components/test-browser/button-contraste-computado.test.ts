/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/button.js';
import type { TgButton } from '../src/button.js';

// HIST-23, pedido da Acessibilidade: o axe não mede o texto de controle desabilitado nem o anel de foco, então a cor computada
// é conferida aqui, por tema (A e B) x modo x cor x variante. Os valores são os da decisão de 12/12 (texto desabilitado, 4,5:1).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const CORES = ['primary', 'secondary', 'tertiary'] as const;
const VARIANTES = ['filled', 'outlined', 'text'] as const;
// Texto desabilitado sobre o fundo desabilitado e sobre a superfície (tema padrão, mesmos neutros no Tema B).
const ESPERADO = { light: { fundo: 4.51, superficie: 5.39 }, dark: { fundo: 5.77, superficie: 6.97 } } as const;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});

function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}
function rgb(cor: string): [number, number, number] {
  const m = cor.match(/[\d.]+/g);
  if (!m || m.length < 3) throw new Error(`cor não reconhecida: ${cor}`);
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}
function luminancia(cor: string): number {
  const [r, g, b] = rgb(cor).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function razao(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
}
const interno = (b: Element) => b.shadowRoot!.querySelector('button')!;
const token = (nome: string) => {
  const sonda = document.createElement('span');
  sonda.style.color = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  document.body.append(sonda);
  const cor = getComputedStyle(sonda).color;
  sonda.remove();
  return cor;
};
function preparar(css: string, modo: 'light' | 'dark'): void {
  injetar(tokensCss);
  if (css) injetar(css);
  document.documentElement.setAttribute('data-tg-mode', modo);
  document.body.style.background = 'var(--tg-color-surface)';
}
async function montar(html: string): Promise<TgButton> {
  const caixa = document.createElement('div');
  caixa.innerHTML = html;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.querySelector('tg-button') as TgButton;
  await el.updateComplete;
  return el;
}

describe('CT-23.12 contraste computado do texto desabilitado (4,5:1)', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: texto desabilitado sobre o fundo desabilitado e sobre a superfície`, async () => {
        preparar(css, modo);
        const superficie = token('--tg-color-surface');
        for (const c of CORES) {
          for (const v of VARIANTES) {
            const el = await montar(`<tg-button color="${c}" variant="${v}" label="Salvar" disabled></tg-button>`);
            const s = getComputedStyle(interno(el));
            const nome = `${c}/${v}`;
            const sobreSuperficie = razao(s.color, superficie);
            expect(sobreSuperficie, `${nome} sobre a superfície`).toBeGreaterThanOrEqual(4.5);
            expect(sobreSuperficie, `${nome} sobre a superfície`).toBeCloseTo(ESPERADO[modo].superficie, 1);
            if (v !== 'text') {
              // No preenchido e no contorno o fundo é o desabilitado; no texto ele é transparente e vale a superfície.
              const sobreFundo = razao(s.color, s.backgroundColor);
              expect(sobreFundo, `${nome} sobre o fundo desabilitado`).toBeGreaterThanOrEqual(4.5);
              expect(sobreFundo, `${nome} sobre o fundo desabilitado`).toBeCloseTo(ESPERADO[modo].fundo, 1);
            }
          }
        }
      });
    }
  }
});

describe('CT-23.13 anel de foco: contraste com a superfície (3:1) e recuo de 2 px', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: anel sólido de 2 px, recuo de 2 px e 3:1 sobre a superfície`, async () => {
        preparar(css, modo);
        const superficie = token('--tg-color-surface');
        for (const c of CORES) {
          for (const v of VARIANTES) {
            const el = await montar(`<tg-button color="${c}" variant="${v}" label="Salvar"></tg-button>`);
            // Parte de um campo antes do botão: o WebKit não leva o Tab do corpo da página ao botão.
            const antes = document.createElement('input');
            el.parentElement!.before(antes);
            criados.push(antes);
            antes.focus();
            await userEvent.tab();
            expect(el.shadowRoot!.activeElement).toBe(interno(el));
            const s = getComputedStyle(interno(el));
            const nome = `${c}/${v}`;
            expect(s.outlineStyle, nome).toBe('solid');
            expect(s.outlineWidth, nome).toBe('2px');
            // O recuo separa o anel do preenchimento colorido; o contraste relevante é o do anel com a página (WCAG 1.4.11).
            expect(s.outlineOffset, nome).toBe('2px');
            expect(razao(s.outlineColor, superficie), `${nome} anel sobre a superfície`).toBeGreaterThanOrEqual(3);
          }
        }
      });
    }
  }
});
