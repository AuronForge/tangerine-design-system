/// <reference types="vite/client" />
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/chip.js';
import type { TgChip } from '../src/chip.js';

// HIST-39 (CT-35.06 e CT-35.11, pedido da Acessibilidade): o axe não mede borda, ícone, anel de foco nem texto desabilitado; a cor computada é conferida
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
    describe(`HIST-39 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      async function montar(html: string): Promise<TgChip> {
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
        const chip = quadro.firstElementChild as TgChip;
        await chip.updateComplete;
        return chip;
      }
      const superficie = () => token('--tg-color-surface');
      const base = (c: TgChip) => c.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
      const estiloDe = (c: TgChip) => getComputedStyle(base(c));

      it('outlined: texto com 4,5:1 e borda com 3:1 contra a superfície', async () => {
        const c = await montar('<tg-chip label="Design"></tg-chip>');
        expect(razao(estiloDe(c).color, estiloDe(c).backgroundColor)).toBeGreaterThanOrEqual(4.5);
        expect(razao(estiloDe(c).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
      });
      it('filled: texto com 4,5:1 contra o fundo suave', async () => {
        const c = await montar('<tg-chip label="Design" variant="filled"></tg-chip>');
        expect(estiloDe(c).backgroundColor).toBe(token('--tg-color-surface-subtle'));
        expect(razao(estiloDe(c).color, estiloDe(c).backgroundColor)).toBeGreaterThanOrEqual(4.5);
      });
      for (const variante of ['outlined', 'filled']) {
        it(`selecionado (${variante}): texto com 4,5:1 contra a tinta e borda com 3:1 contra a superfície`, async () => {
          const c = await montar(`<tg-chip label="Design" variant="${variante}" selectable selected></tg-chip>`);
          expect(estiloDe(c).backgroundColor).toBe(token('--tg-color-action-primary-background-hover'));
          expect(estiloDe(c).color).toBe(token('--tg-color-action-primary-text'));
          expect(razao(estiloDe(c).color, estiloDe(c).backgroundColor)).toBeGreaterThanOrEqual(4.5);
          expect(razao(estiloDe(c).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
        });
      }
      for (const variante of ['outlined', 'filled']) {
        it(`remoção (${variante}): o ícone do botão passa em 3:1 contra o chip`, async () => {
          const c = await montar(`<tg-chip label="Design" variant="${variante}" removable></tg-chip>`);
          const botao = c.shadowRoot!.querySelector<HTMLElement>('[part=remove]')!;
          expect(razao(getComputedStyle(botao).color, estiloDe(c).backgroundColor)).toBeGreaterThanOrEqual(3);
        });
      }
      it('anel de foco: 3:1 contra a superfície', async () => {
        await montar('<tg-chip label="Design" selectable></tg-chip>');
        expect(razao(token('--tg-color-focus-ring'), superficie())).toBeGreaterThanOrEqual(3);
      });
      it('hover do outlined: a borda vira border-field-hover e continua com 3:1', async () => {
        const c = await montar('<tg-chip label="Design" selectable></tg-chip>');
        await userEvent.hover(base(c));
        await new Promise((r) => setTimeout(r, 250)); // a transição de cor dura 100 ms
        expect(estiloDe(c).borderTopColor).toBe(token('--tg-color-border-field-hover'));
        expect(razao(estiloDe(c).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
        await userEvent.unhover(document.body);
      });
      it('hover do filled: o fundo escurece um degrau (token próprio), a borda não muda e o texto mantém 4,5:1', async () => {
        const c = await montar('<tg-chip label="Design" selectable variant="filled"></tg-chip>');
        const repouso = estiloDe(c).backgroundColor;
        await userEvent.hover(base(c));
        await new Promise((r) => setTimeout(r, 250)); // a transição de cor dura 100 ms
        expect(estiloDe(c).backgroundColor).toBe(token('--tg-color-surface-subtle-hover'));
        expect(estiloDe(c).backgroundColor).not.toBe(repouso);
        expect(estiloDe(c).borderTopColor).toBe('rgba(0, 0, 0, 0)');
        expect(razao(estiloDe(c).color, estiloDe(c).backgroundColor)).toBeGreaterThanOrEqual(4.5);
        await userEvent.unhover(document.body);
      });
      it('desabilitado: a borda é tracejada', async () => {
        const c = await montar('<tg-chip label="Design" disabled></tg-chip>');
        expect(estiloDe(c).borderTopStyle).toBe('dashed');
      });
    });
  }
}
