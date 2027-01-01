/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/surface.js';
import type { TgSurface } from '../src/surface.js';

// HIST-52: contrato do tg-surface (DA-52): elevation, padding, surface, borda sempre desenhada e --tg-surface-radius.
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
async function criar(marcacao: string): Promise<TgSurface> {
  const caixa = document.createElement('div');
  caixa.innerHTML = marcacao;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.querySelector('tg-surface') as TgSurface;
  await el.updateComplete;
  return el;
}
const estilo = (el: Element) => getComputedStyle(el);

// O `declare global` de HTMLElementTagNameMap tipa `createElement` sem cast (o typecheck falha sem ele).
const tipado: TgSurface = document.createElement('tg-surface');

describe('HIST-52 <tg-surface>', () => {
  it('createElement(\'tg-surface\') devolve um TgSurface', () => {
    expect(tipado.localName).toBe('tg-surface');
  });

  it('os padrões são elevation none, padding md e surface none', async () => {
    injetar(tokensCss);
    const el = await criar('<tg-surface>a</tg-surface>');
    expect([el.elevation, el.padding, el.surface]).toEqual(['none', 'md', 'none']);
    expect([estilo(el).padding, estilo(el).boxShadow, estilo(el).backgroundColor]).toEqual(['16px', 'none', 'rgba(0, 0, 0, 0)']);
  });

  it('cada padding vale a escala e acompanha o token do tema', async () => {
    injetar(tokensCss);
    for (const [nome, px] of [['none', 0], ['xs', 4], ['sm', 8], ['md', 16], ['lg', 24], ['xl', 32]] as const) {
      expect(estilo(await criar(`<tg-surface padding="${nome}">a</tg-surface>`)).padding, nome).toBe(`${px}px`);
    }
    injetar(':root { --tg-space-md: 20px; }');
    expect(estilo(await criar('<tg-surface padding="md">a</tg-surface>')).padding).toBe('20px');
  });

  for (const [tema, css] of Object.entries({ A: '', B: temaB })) {
    for (const modo of ['light', 'dark']) {
      it(`elevation usa a sombra do tema ${tema}, modo ${modo}; surface usa um único token; a borda é sempre desenhada`, async () => {
        injetar(tokensCss + css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        injetar('#ref-sm { box-shadow: var(--tg-shadow-sm) } #ref-md { box-shadow: var(--tg-shadow-md) } #ref-raised { background: var(--tg-color-surface-raised) } #ref-subtle { background: var(--tg-color-surface-subtle) } #ref-borda { border: 1px solid var(--tg-color-border-divider) }');
        const sombra = async (valor: string, ref: string) => {
          const el = await criar(`<tg-surface elevation="${valor}">a</tg-surface><div id="${ref}"></div>`);
          expect(estilo(el).boxShadow).toBe(estilo(el.nextElementSibling!).boxShadow);
          return estilo(el).boxShadow;
        };
        expect(await sombra('low', 'ref-sm')).not.toBe('none');
        expect(await sombra('high', 'ref-md')).not.toBe('none');
        for (const [valor, ref] of [['raised', 'ref-raised'], ['subtle', 'ref-subtle']] as const) {
          const el = await criar(`<tg-surface surface="${valor}">a</tg-surface><div id="${ref}"></div>`);
          expect(estilo(el).backgroundColor).toBe(estilo(el.nextElementSibling!).backgroundColor);
        }
        for (const valor of ['none', 'raised', 'subtle']) {
          const el = await criar(`<tg-surface surface="${valor}">a</tg-surface><div id="ref-borda"></div>`);
          const ref = el.nextElementSibling!;
          expect([estilo(el).borderTopWidth, estilo(el).borderTopStyle, estilo(el).borderTopColor]).toEqual([estilo(ref).borderTopWidth, estilo(ref).borderTopStyle, estilo(ref).borderTopColor]);
          expect(estilo(el).borderTopWidth).toBe('1px');
          ref.removeAttribute('id');
        }
      });
    }
  }

  it('hidden esconde o cartão mesmo quando o produto escreve um display em tg-surface', async () => {
    injetar('tg-surface.forca { display: flex; }');
    const el = await criar('<tg-surface class="forca" hidden>a</tg-surface>');
    expect(estilo(el).display).toBe('none');
    el.hidden = false;
    expect(estilo(el).display).toBe('flex');
  });

  it('tirar o atributo padding com o valor já em md mantém o espaçamento de 16 px', async () => {
    const el = await criar('<tg-surface>a</tg-surface>');
    expect(el.padding).toBe('md');
    el.removeAttribute('padding');
    await el.updateComplete;
    expect(el.padding).toBe('md');
    expect(estilo(el).paddingTop).toBe('16px');
  });

  it('o raio vem de --tg-surface-radius, com radius.md (8 px) como padrão', async () => {
    injetar(tokensCss);
    expect(estilo(await criar('<tg-surface>a</tg-surface>')).borderTopLeftRadius).toBe('8px');
    injetar('.quadrado { --tg-surface-radius: 2px }');
    expect(estilo(await criar('<tg-surface class="quadrado">a</tg-surface>')).borderTopLeftRadius).toBe('2px');
  });

  it('valor fora da lista avisa e vale o padrão', async () => {
    injetar(tokensCss);
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    for (const atributo of ['elevation="medium"', 'padding="2xl"', 'surface="default"']) {
      const el = await criar(`<tg-surface ${atributo}>a</tg-surface>`);
      expect([el.elevation, el.padding, el.surface], atributo).toEqual(['none', 'md', 'none']);
    }
    expect(aviso).toHaveBeenCalledTimes(3);
  });

  it('não tem role, tabindex nem foco; hidden não ocupa espaço; o CSS do produto continua valendo', async () => {
    injetar(`${tokensCss} .coluna { display: flex }`);
    const el = await criar('<tg-surface class="coluna">a</tg-surface>');
    expect([el.getAttribute('role'), el.getAttribute('tabindex'), estilo(el).display]).toEqual([null, null, 'flex']);
    el.focus();
    expect(document.activeElement).not.toBe(el);
    expect(el.shadowRoot!.innerHTML.replace(/<!--.*?-->/g, '').trim()).toBe('<slot></slot>');
    const oculto = await criar('<tg-surface hidden>a</tg-surface>');
    expect([estilo(oculto).display, oculto.getBoundingClientRect().height]).toEqual(['none', 0]);
  });
});
