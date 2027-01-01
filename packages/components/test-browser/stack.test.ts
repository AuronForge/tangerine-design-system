/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import '../src/stack.js';
import type { TgStack } from '../src/stack.js';

// HIST-49: cenários CT-49.01 a CT-49.09, CT-49.13 e CT-49.14.
const criados: Element[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});
function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}
async function criar(marcacao: string): Promise<TgStack> {
  const caixa = document.createElement('div');
  caixa.innerHTML = marcacao;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.querySelector('tg-stack') as TgStack;
  await el.updateComplete;
  return el;
}
const estilo = (el: Element) => getComputedStyle(el);
const retangulos = (el: Element) => [...el.children].map((c) => c.getBoundingClientRect());
// O valor computado de um mesmo CSS muda entre motores e versões (o Chromium 159 devolve `flow-start` para `flex-start`):
// o esperado é o que o motor computa num `div` comum.
function computado(propriedade: 'alignItems' | 'justifyContent' | 'flexDirection' | 'rowGap', valor: string): string {
  const ref = document.createElement('div');
  ref.style.display = 'flex';
  ref.style[propriedade] = valor;
  document.body.append(ref);
  criados.push(ref);
  return estilo(ref)[propriedade];
}
const ITEM = '<div style="width:80px;height:20px">a</div>';

describe('HIST-49 <tg-stack>', () => {
  it('CT-49.01: os padrões são coluna, gap md, stretch e início', async () => {
    injetar(tokensCss);
    const e = estilo(await criar('<tg-stack>a</tg-stack>'));
    expect([e.display, e.flexDirection, e.rowGap, e.columnGap, e.alignItems, e.justifyContent, e.flexWrap])
      .toEqual(['flex', 'column', '16px', '16px', 'stretch', computado('justifyContent', 'flex-start'), 'nowrap']);
  });

  it('CT-49.02: cada direction, gap, align e justify vale o CSS correspondente', async () => {
    injetar(tokensCss);
    const casos = [
      ['direction', 'flexDirection', { column: 'column', row: 'row' }],
      ['gap', 'rowGap', { none: '0px', xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' }],
      ['align', 'alignItems', { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' }],
      ['justify', 'justifyContent', { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' }],
    ] as const;
    for (const [atributo, propriedade, valores] of casos) {
      for (const [valor, css] of Object.entries(valores)) {
        expect(estilo(await criar(`<tg-stack ${atributo}="${valor}">a</tg-stack>`))[propriedade], `${atributo}=${valor}`).toBe(computado(propriedade, css));
      }
    }
  });

  it('CT-49.03 e CT-49.14: em row só quebra com wrap, e em coluna o wrap não tem efeito', async () => {
    injetar(tokensCss);
    const itens = ITEM.repeat(3);
    const topos = async (atributos: string) => new Set(retangulos(await criar(`<tg-stack ${atributos} style="width:200px">${itens}</tg-stack>`)).map((r) => r.top)).size;
    expect(await topos('direction="row"')).toBe(1);
    expect(await topos('direction="row" wrap')).toBe(2);
    expect(estilo(await criar('<tg-stack wrap>a</tg-stack>')).flexWrap).toBe('nowrap');
  });

  it('CT-49.04: a distância entre itens é o gap, sem margem nos filhos', async () => {
    injetar(tokensCss);
    const el = await criar(`<tg-stack gap="lg">${ITEM.repeat(2)}</tg-stack>`);
    const [a, b] = retangulos(el);
    expect(b!.top - a!.bottom).toBe(24);
    expect(estilo(el.firstElementChild!).margin).toBe('0px');
  });

  it('CT-49.05: o CSS do produto no tg-stack vence o padrão (DA-52)', async () => {
    injetar(`${tokensCss} tg-stack { flex-direction: row }`);
    const el = await criar(`<tg-stack>${ITEM.repeat(2)}</tg-stack>`);
    expect([el.direction, estilo(el).flexDirection]).toEqual(['column', 'row']);
    const [a, b] = retangulos(el);
    expect(b!.top).toBe(a!.top);
  });

  it('CT-49.07: valor fora da lista avisa e vale o padrão', async () => {
    injetar(tokensCss);
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await criar('<tg-stack direction="row-reverse" gap="2xl" align="baseline" justify="around">a</tg-stack>');
    expect([el.direction, el.gap, el.align, el.justify, estilo(el).flexDirection, estilo(el).rowGap]).toEqual(['column', 'md', 'stretch', 'start', 'column', '16px']);
    expect(aviso).toHaveBeenCalledTimes(4);
  });

  it('CT-49.08: hidden não ocupa espaço', async () => {
    const el = await criar('<tg-stack hidden>a</tg-stack>');
    expect([estilo(el).display, el.getBoundingClientRect().height]).toEqual(['none', 0]);
  });

  it('CT-49.06 e CT-49.09: sem role, tabindex nem foco, e a ordem visual é a do código', async () => {
    injetar(tokensCss);
    const el = await criar('<tg-stack direction="row"><button>1</button><button>2</button><button>3</button></tg-stack>');
    expect([el.getAttribute('role'), el.getAttribute('tabindex')]).toEqual([null, null]);
    el.focus();
    expect(document.activeElement).not.toBe(el);
    const esquerdas = retangulos(el).map((r) => r.left);
    expect(esquerdas).toEqual([...esquerdas].sort((a, b) => a - b));
    expect(el.shadowRoot!.innerHTML.replace(/<!--.*?-->/g, '').trim()).toBe('<slot></slot>');
  });

  it('CT-49.13: o gap padrão acompanha o token do tema', async () => {
    injetar(`${tokensCss} :root { --tg-space-md: 20px; }`);
    expect(estilo(await criar('<tg-stack>a</tg-stack>')).rowGap).toBe('20px');
  });
});
