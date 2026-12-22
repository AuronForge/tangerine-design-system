/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { cdp, userEvent } from 'vitest/browser';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import '../src/button.js';
import type { TgButton } from '../src/button.js';

// Trecho do Tema B (packages/tokens/test/fixtures/tema-b.css): raio da escala em 12 px (desenho aprovado, HIST-10).
const temaB = ':root { --tg-radius-md: 12px; --tg-radius-lg: 16px; }';
const VARIANTES = ['primary', 'secondary', 'tertiary'] as const;
const TAMANHOS = { sm: 32, md: 40, lg: 48 } as const;
const MODOS = ['light', 'dark'] as const;

const criados: HTMLElement[] = [];
function montar(html: string): HTMLElement {
  const c = document.createElement('div');
  c.innerHTML = html;
  document.body.append(c);
  criados.push(c);
  return c;
}
function injetar(css: string): HTMLStyleElement {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
  return estilo;
}
const raiz = document.documentElement;
const interno = (b: Element) => b.shadowRoot!.querySelector('button')!;
const estilo = (b: Element) => getComputedStyle(interno(b));
/** Resolve uma cor (token ou valor) para o formato rgb() que o navegador devolve. */
function rgb(valor: string): string {
  const sonda = document.createElement('span');
  sonda.style.color = valor;
  document.body.append(sonda);
  const resolvido = getComputedStyle(sonda).color;
  sonda.remove();
  return resolvido;
}
const token = (nome: string) => rgb(getComputedStyle(raiz).getPropertyValue(nome).trim());

beforeAll(() => {
  injetar(tokensCss);
});
afterEach(() => {
  criados.splice(0).forEach((c) => (c.isConnected ? c.remove() : undefined));
  injetar(tokensCss); // volta a folha padrão depois de testes que a substituem
  criados.pop();
  raiz.removeAttribute('data-tg-mode');
});

async function botao(variant: string, size = 'md', extra = ''): Promise<TgButton> {
  const el = montar(`<tg-button variant="${variant}" size="${size}" label="Ok" ${extra}></tg-button>`).firstElementChild as TgButton;
  await el.updateComplete;
  return el;
}
async function pressionar(el: Element): Promise<() => Promise<void>> {
  const r = interno(el).getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const sessao = cdp();
  await sessao.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sessao.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  return async () => {
    await sessao.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
}

describe('CT-19.01 matriz variante × tamanho × modo', () => {
  for (const modo of MODOS) {
    it(`renderiza as nove combinações com a altura do tamanho (${modo})`, async () => {
      raiz.setAttribute('data-tg-mode', modo);
      for (const v of VARIANTES) {
        for (const [t, altura] of Object.entries(TAMANHOS)) {
          const el = await botao(v, t);
          expect(interno(el).getBoundingClientRect().height, `${v}/${t}`).toBe(altura);
        }
      }
    });
  }
});

describe('cores por variante, estado e modo (semânticos)', () => {
  const ESPERADO = {
    primary: { bg: 'action-primary', fg: 'text-on-action', hover: 'action-primary-hover', pressed: 'action-primary-pressed', fgHover: 'text-on-action', fgPressed: 'text-on-action' },
    secondary: { bg: 'surface', fg: 'action-secondary-text', hover: 'action-secondary-background-hover', pressed: 'action-secondary-background-pressed', fgHover: 'action-secondary-text', fgPressed: 'action-secondary-text-pressed' },
    tertiary: { bg: null, fg: 'action-secondary-text', hover: 'action-secondary-background-hover', pressed: 'action-secondary-background-pressed', fgHover: 'action-secondary-text', fgPressed: 'action-secondary-text-pressed' },
  } as const;

  for (const modo of MODOS) {
    for (const v of VARIANTES) {
      it(`${v} em ${modo}: default, hover e pressed`, async () => {
        raiz.setAttribute('data-tg-mode', modo);
        const e = ESPERADO[v];
        const el = await botao(v);
        const s = estilo(el);
        expect(s.backgroundColor).toBe(e.bg ? token(`--tg-color-${e.bg}`) : 'rgba(0, 0, 0, 0)');
        expect(s.color).toBe(token(`--tg-color-${e.fg}`));

        await userEvent.hover(interno(el));
        await new Promise((r) => setTimeout(r, 150));
        expect(estilo(el).backgroundColor).toBe(token(`--tg-color-${e.hover}`));
        expect(estilo(el).color).toBe(token(`--tg-color-${e.fgHover}`));

        const soltar = await pressionar(el);
        await new Promise((r) => setTimeout(r, 150));
        expect(estilo(el).backgroundColor).toBe(token(`--tg-color-${e.pressed}`));
        expect(estilo(el).color).toBe(token(`--tg-color-${e.fgPressed}`));
        await soltar();
      });
    }
  }

  it('CT-19.09: pressed escurece no claro e clareia no escuro (primary)', async () => {
    const luz = (c: string) => c.match(/\d+/g)!.slice(0, 3).map(Number).reduce((a, b) => a + b, 0);
    raiz.setAttribute('data-tg-mode', 'light');
    expect(luz(token('--tg-color-action-primary-pressed'))).toBeLessThan(luz(token('--tg-color-action-primary')));
    raiz.setAttribute('data-tg-mode', 'dark');
    expect(luz(token('--tg-color-action-primary-pressed'))).toBeGreaterThan(luz(token('--tg-color-action-primary')));
  });
});

describe('CT-19.14 disabled (atributo e fieldset)', () => {
  for (const modo of MODOS) {
    it(`cores e bordas por variante em ${modo}`, async () => {
      raiz.setAttribute('data-tg-mode', modo);
      for (const v of VARIANTES) {
        const el = await botao(v, 'md', 'disabled');
        const s = estilo(el);
        expect(s.color, v).toBe(token('--tg-color-action-disabled-text'));
        expect(s.backgroundColor, v).toBe(v === 'tertiary' ? 'rgba(0, 0, 0, 0)' : token('--tg-color-action-disabled-background'));
        if (v === 'secondary') {
          expect(s.borderTopStyle).toBe('dashed');
          expect(s.borderTopWidth).toBe('1px');
          expect(s.borderTopColor).toBe(token('--tg-color-action-disabled-text'));
        } else {
          expect(s.borderTopColor, v).toBe('rgba(0, 0, 0, 0)');
        }
      }
    });
  }
  it('dentro de <fieldset disabled> o visual é o de desabilitado, sem o atributo', async () => {
    const c = montar('<fieldset disabled><tg-button variant="primary" label="Ok"></tg-button></fieldset>');
    const el = c.querySelector('tg-button') as TgButton;
    await el.updateComplete;
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(estilo(el).backgroundColor).toBe(token('--tg-color-action-disabled-background'));
    expect(estilo(el).color).toBe(token('--tg-color-action-disabled-text'));
  });
  it('desabilitado ignora hover', async () => {
    const el = await botao('primary', 'md', 'disabled');
    await userEvent.hover(interno(el));
    await new Promise((r) => setTimeout(r, 150));
    expect(estilo(el).backgroundColor).toBe(token('--tg-color-action-disabled-background'));
  });
});

describe('CT-19.04 foco', () => {
  it('anel de foco com a cor --tg-color-focus-ring, em cada variante e em hover', async () => {
    for (const v of VARIANTES) {
      const el = await botao(v);
      await userEvent.tab();
      expect(el.shadowRoot!.activeElement).toBe(interno(el));
      const s = estilo(el);
      expect(s.outlineStyle, v).toBe('solid');
      expect(s.outlineWidth, v).toBe('2px');
      expect(s.outlineColor, v).toBe(token('--tg-color-focus-ring'));
      expect(s.outlineOffset, v).toBe('2px');
      await userEvent.hover(interno(el));
      expect(estilo(el).outlineStyle).toBe('solid');
      interno(el).blur();
      await userEvent.unhover(interno(el));
    }
  });
});

describe('CT-19.10/11 raio e peso por token de componente', () => {
  it('8 px no tema padrão; 12 px com o Tema B, sem valor de raio no componente', async () => {
    const el = await botao('primary');
    expect(estilo(el).borderTopLeftRadius).toBe('8px');
    injetar(temaB);
    expect(estilo(el).borderTopLeftRadius).toBe('12px');
  });
  it('sobrescrever só --tg-button-radius muda só o botão', async () => {
    const el = await botao('primary');
    const campo = montar('<div id="campo" style="border-radius: var(--tg-radius-md)"></div>').firstElementChild!;
    injetar(':root { --tg-button-radius: 2px; }');
    expect(estilo(el).borderTopLeftRadius).toBe('2px');
    expect(getComputedStyle(campo).borderTopLeftRadius).toBe('8px');
  });
  it('--tg-button-font-weight tem padrão medium (500) e pode ser sobrescrito', async () => {
    const el = await botao('primary');
    expect(estilo(el).fontWeight).toBe('500');
    injetar(':root { --tg-button-font-weight: 700; }');
    expect(estilo(el).fontWeight).toBe('700');
  });
});

describe('CT-19.15 movimento', () => {
  it('transiciona só cor de fundo, de texto e borda, em 100 ms', async () => {
    const el = await botao('primary');
    const s = estilo(el);
    expect(s.transitionProperty).toBe('background-color, color, border-color');
    expect(s.transitionDuration).toBe('0.1s, 0.1s, 0.1s');
  });
});

