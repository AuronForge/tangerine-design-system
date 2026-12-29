/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/radio-group.js';
import type { TgRadioGroup } from '../src/radio-group.js';

// HIST-34 (CT-34.07 e CT-34.11, pedido da Acessibilidade): o axe não mede borda, ícone, anel de foco nem texto desabilitado; a cor computada é conferida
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
    describe(`HIST-34 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      async function montar(html: string): Promise<TgRadioGroup> {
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
        const campo = quadro.firstElementChild as TgRadioGroup;
        await campo.updateComplete;
        return campo;
      }
      const superficie = () => token('--tg-color-surface');

      const grupo = (atributos: string) => `<tg-radio-group label="Plano" ${atributos}><tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio></tg-radio-group>`;
      const circulo = (c: TgRadioGroup, i: number) => c.querySelectorAll('tg-radio')[i]!.shadowRoot!.querySelector<HTMLElement>('[part=control]')!;
      const ponto = (c: TgRadioGroup, i: number) => c.querySelectorAll('tg-radio')[i]!.shadowRoot!.querySelector<HTMLElement>('.ponto')!;

      it('legenda, texto das opções e dica passam em 4,5:1 contra a superfície', async () => {
        const c = await montar(grupo('hint="Você pode mudar depois"'));
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('[part=label]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('[part=hint]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
        expect(razao(getComputedStyle(c.querySelector('tg-radio')!.shadowRoot!.querySelector('[part=label]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });

      it('a borda do círculo passa em 3:1 contra a superfície', async () => {
        const c = await montar(grupo(''));
        expect(razao(getComputedStyle(circulo(c, 0)).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
      });

      it('marcado: a borda e o ponto passam em 3:1 contra a superfície, e o ponto aparece', async () => {
        const c = await montar(grupo('value="b"'));
        expect(razao(getComputedStyle(circulo(c, 1)).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
        expect(razao(getComputedStyle(ponto(c, 1)).backgroundColor, superficie())).toBeGreaterThanOrEqual(3);
        expect(getComputedStyle(ponto(c, 1)).transform).not.toBe('matrix(0, 0, 0, 0, 0, 0)');
        expect(getComputedStyle(ponto(c, 0)).transform).toBe('matrix(0, 0, 0, 0, 0, 0)');
      });

      it('erro: texto 4,5:1 contra a superfície', async () => {
        const c = await montar(grupo('invalid error-message="Escolha um plano"'));
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('[part=error]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });

      it('anel de foco: 3:1 contra a superfície', async () => {
        await montar(grupo(''));
        expect(razao(token('--tg-color-focus-ring'), superficie())).toBeGreaterThanOrEqual(3);
      });

      it('desabilitado: o texto da opção passa em 4,5:1 contra a superfície', async () => {
        const c = await montar(grupo('disabled'));
        expect(razao(getComputedStyle(c.querySelector('tg-radio')!.shadowRoot!.querySelector('[part=label]')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });
    });
  }
}
