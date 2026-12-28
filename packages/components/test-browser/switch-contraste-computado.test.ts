/// <reference types="vite/client" />
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/switch.js';
import type { TgSwitch } from '../src/switch.js';

// HIST-35 (CT-35.06 e CT-35.11, pedido da Acessibilidade): o axe não mede borda, ícone, anel de foco nem texto desabilitado; a cor computada é conferida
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
    describe(`HIST-35 contraste computado: tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      async function montar(html: string): Promise<TgSwitch> {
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
        const campo = quadro.firstElementChild as TgSwitch;
        await campo.updateComplete;
        return campo;
      }
      const superficie = () => token('--tg-color-surface');

      const trilho = (c: TgSwitch) => c.shadowRoot!.querySelector<HTMLElement>('[part=track]')!;
      const botao = (c: TgSwitch) => c.shadowRoot!.querySelector<HTMLElement>('[part=thumb]')!;

      it('rótulo, dica e texto de estado passam em 4,5:1 contra a superfície', async () => {
        const c = await montar('<tg-switch label="Notificações" hint="Avisos por e-mail"></tg-switch>');
        for (const seletor of ['label', '[part=hint]', '[part=state]']) {
          expect(razao(getComputedStyle(c.shadowRoot!.querySelector(seletor)!).color, superficie()), seletor).toBeGreaterThanOrEqual(4.5);
        }
      });

      it('desligado: a borda do trilho passa em 3:1 contra a superfície e o botão em 3:1 contra o trilho', async () => {
        const c = await montar('<tg-switch label="Notificações"></tg-switch>');
        expect(razao(getComputedStyle(trilho(c)).borderTopColor, superficie())).toBeGreaterThanOrEqual(3);
        expect(razao(getComputedStyle(botao(c)).backgroundColor, getComputedStyle(trilho(c)).backgroundColor)).toBeGreaterThanOrEqual(3);
      });

      it('ligado: o trilho passa em 3:1 contra a superfície e o botão em 3:1 contra o trilho', async () => {
        const c = await montar('<tg-switch label="Notificações" checked></tg-switch>');
        const fundo = getComputedStyle(trilho(c)).backgroundColor;
        expect(razao(fundo, superficie())).toBeGreaterThanOrEqual(3);
        expect(razao(getComputedStyle(botao(c)).backgroundColor, fundo)).toBeGreaterThanOrEqual(3);
      });

      it('hover desligado: a borda do trilho vira border-field-hover e passa em 3:1 contra a superfície', async () => {
        const c = await montar('<tg-switch label="Notificações"></tg-switch>');
        await userEvent.hover(trilho(c));
        await new Promise((r) => setTimeout(r, 250)); // a transição de cor dura 100 ms
        const borda = getComputedStyle(trilho(c)).borderTopColor;
        expect(borda).toBe(token('--tg-color-border-field-hover'));
        expect(razao(borda, superficie())).toBeGreaterThanOrEqual(3);
        await userEvent.unhover(document.body);
      });

      it('hover ligado: o fundo do trilho vira action-primary-hover, com 3:1 contra a superfície e o botão com 3:1 contra o fundo', async () => {
        const c = await montar('<tg-switch label="Notificações" checked></tg-switch>');
        await userEvent.hover(trilho(c));
        await new Promise((r) => setTimeout(r, 250)); // a transição de cor dura 100 ms
        const fundo = getComputedStyle(trilho(c)).backgroundColor;
        expect(fundo).toBe(token('--tg-color-action-primary-hover'));
        expect(razao(fundo, superficie())).toBeGreaterThanOrEqual(3);
        expect(razao(getComputedStyle(botao(c)).backgroundColor, fundo)).toBeGreaterThanOrEqual(3);
        await userEvent.unhover(document.body);
      });

      it('desabilitado: o hover não muda o trilho tracejado', async () => {
        const c = await montar('<tg-switch label="Notificações" checked disabled></tg-switch>');
        const antes = getComputedStyle(trilho(c)).backgroundColor;
        await userEvent.hover(trilho(c), { force: true });
        await new Promise((r) => setTimeout(r, 250));
        expect(getComputedStyle(trilho(c)).backgroundColor).toBe(antes);
        expect(getComputedStyle(trilho(c)).borderTopStyle).toBe('dashed');
        await userEvent.unhover(document.body);
      });

      it('anel de foco: 3:1 contra a superfície', async () => {
        await montar('<tg-switch label="Notificações"></tg-switch>');
        expect(razao(token('--tg-color-focus-ring'), superficie())).toBeGreaterThanOrEqual(3);
      });

      it('desabilitado: rótulo com 4,5:1 contra a superfície', async () => {
        const c = await montar('<tg-switch label="Notificações" disabled></tg-switch>');
        expect(razao(getComputedStyle(c.shadowRoot!.querySelector('label')!).color, superficie())).toBeGreaterThanOrEqual(4.5);
      });
    });
  }
}
