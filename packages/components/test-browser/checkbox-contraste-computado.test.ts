/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/checkbox.js';
import type { TgCheckbox } from '../src/checkbox.js';

// HIST-33 (CT-33.08 e CT-33.12, pedido da Acessibilidade): o axe não mede borda, ícone, anel de foco nem texto desabilitado; a cor computada é conferida
// aqui, por tema (A e B) e modo. Texto: 4,5:1. Borda do campo, borda de erro e anel de foco contra a superfície: 3:1 (WCAG 1.4.11).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});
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
    describe(`HIST-33 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      async function montar(html: string): Promise<TgCheckbox> {
        const estilo = document.createElement('style');
        estilo.textContent = tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'padding:16px;background:var(--tg-color-surface);width:320px';
        quadro.innerHTML = html;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        const campo = quadro.firstElementChild as TgCheckbox;
        await campo.updateComplete;
        return campo;
      }
      const superficie = () => token('--tg-color-surface');

      const caixa = (c: TgCheckbox) => c.shadowRoot!.querySelector<HTMLElement>('[part=control]')!;

      it('rótulo e dica passam em 4,5:1 contra a superfície', async () => {
        const c = await montar('<tg-checkbox label="Aceito" hint="Leia antes"></tg-checkbox>');
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('label')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('[part=hint]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });

      it('a borda da caixa passa em 3:1 contra a superfície', async () => {
        const c = await montar('<tg-checkbox label="Aceito"></tg-checkbox>');
        expect(razao(getComputedStyle(caixa(c)).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
      });

      it('marcado: o fundo passa em 3:1 contra a superfície e a marca em 3:1 contra o fundo', async () => {
        const c = await montar('<tg-checkbox label="Aceito" checked></tg-checkbox>');
        const fundo = getComputedStyle(caixa(c)).backgroundColor;
        expect(razao(fundo, superficie())).toBeGreaterThanOrEqual(3);
        expect(razao(getComputedStyle(caixa(c)).color, fundo)).toBeGreaterThanOrEqual(3);
        expect(getComputedStyle(c.shadowRoot!.querySelector('tg-icon')!).display).not.toBe('none');
      });

      it('erro: texto 4,5:1 e borda 3:1 contra a superfície', async () => {
        const c = await montar('<tg-checkbox label="Aceito" invalid error-message="Aceite os termos"></tg-checkbox>');
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('[part=error]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
        expect(razao(getComputedStyle(caixa(c)).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
      });

      it('anel de foco: 3:1 contra a superfície', async () => {
        await montar('<tg-checkbox label="Aceito"></tg-checkbox>');
        expect(razao(token('--tg-color-focus-ring'), superficie())).toBeGreaterThanOrEqual(3);
      });

      it('desabilitado: rótulo com 4,5:1 contra a superfície', async () => {
        const c = await montar('<tg-checkbox label="Aceito" disabled></tg-checkbox>');
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('label')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });
    });
  }
}
