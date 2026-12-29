/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/box.js';
import type { TgBox } from '../src/box.js';

// HIST-48: cenários CT-48.01 a CT-48.08 e CT-48.14.
const criados: Element[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  vi.restoreAllMocks();
});
function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}
async function criar(marcacao: string): Promise<TgBox> {
  const caixa = document.createElement('div');
  caixa.innerHTML = marcacao;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.querySelector('tg-box') as TgBox;
  await el.updateComplete;
  return el;
}
const estilo = (el: Element) => getComputedStyle(el);

describe('HIST-48 <tg-box>', () => {
  it('CT-48.01: cada padding vale a escala, e o padrão é none', async () => {
    injetar(tokensCss);
    expect(estilo(await criar('<tg-box>a</tg-box>')).padding).toBe('0px');
    for (const [nome, px] of [['none', 0], ['xs', 4], ['sm', 8], ['md', 16], ['lg', 24], ['xl', 32]] as const) {
      expect(estilo(await criar(`<tg-box padding="${nome}">a</tg-box>`)).padding, nome).toBe(`${px}px`);
    }
  });

  it('CT-48.02: o padding acompanha o token do tema', async () => {
    injetar(`${tokensCss} :root { --tg-space-md: 20px; }`);
    expect(estilo(await criar('<tg-box padding="md">a</tg-box>')).padding).toBe('20px');
  });

  for (const [tema, css] of Object.entries({ A: '', B: temaB })) {
    for (const modo of ['light', 'dark']) {
      it(`CT-48.03: surface usa o token do tema ${tema}, modo ${modo}, sem borda`, async () => {
        injetar(tokensCss + css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        injetar('#ref-default { background: var(--tg-color-surface) } #ref-subtle { background: var(--tg-color-surface-subtle) }');
        for (const valor of ['default', 'subtle']) {
          const el = await criar(`<tg-box surface="${valor}">a</tg-box><div id="ref-${valor}"></div>`);
          expect(estilo(el).backgroundColor).toBe(estilo(el.nextElementSibling!).backgroundColor);
          expect(estilo(el).borderTopStyle).toBe('none');
        }
        expect(estilo(await criar('<tg-box>a</tg-box>')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      });
    }
  }

  it('CT-48.04: valor fora da lista avisa e vale o padrão', async () => {
    injetar(tokensCss);
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    for (const atributo of ['padding="2xl"', 'surface="strong"', 'surface="raised"']) {
      const el = await criar(`<tg-box ${atributo}>a</tg-box>`);
      expect([el.padding, el.surface, estilo(el).padding, estilo(el).backgroundColor], atributo).toEqual(['none', 'none', '0px', 'rgba(0, 0, 0, 0)']);
    }
    expect(aviso).toHaveBeenCalledTimes(3);
  });

  it('CT-48.05 e CT-48.08: a tag não muda com as, e não há role, tabindex nem foco', async () => {
    const el = await criar('<tg-box as="section">a</tg-box>');
    expect([el.localName, el.getAttribute('role'), el.getAttribute('tabindex')]).toEqual(['tg-box', null, null]);
    el.focus();
    expect(document.activeElement).not.toBe(el);
    expect(el.shadowRoot!.innerHTML.replace(/<!--.*?-->/g, '').trim()).toBe('<slot></slot>');
  });

  it('CT-48.06 e CT-48.14: o CSS do produto continua valendo, e um Box dentro de outro não herda nada', async () => {
    injetar(`${tokensCss} .filho { display: inline-block; margin-top: 7px } .coluna { display: flex }`);
    const el = await criar('<tg-box class="coluna" padding="xl" surface="subtle"><span class="filho">a</span><tg-box>b</tg-box></tg-box>');
    expect(estilo(el).display).toBe('flex');
    expect(estilo(el.querySelector('.filho')!).marginTop).toBe('7px');
    const interno = el.querySelector('tg-box')!;
    expect([estilo(interno).padding, estilo(interno).backgroundColor]).toEqual(['0px', 'rgba(0, 0, 0, 0)']);
  });

  it('CT-48.07: hidden não ocupa espaço', async () => {
    const el = await criar('<tg-box hidden padding="xl">a</tg-box>');
    expect([estilo(el).display, el.getBoundingClientRect().height]).toEqual(['none', 0]);
  });
});
