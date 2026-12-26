import { afterEach, describe, expect, it } from 'vitest';
import '../src/icon.js';
import type { TgIcon } from '../src/icon.js';

// HIST-28 (DA-42e, contrato e06-hist-28-icon-contrato, revisão 4): a tabela de respiro decidida com a Product Designer em 26/12.
// A caixa do `tg-icon` tem 16, 24 e 32 px; o `svg` interno tem 2 px de padding por lado (em rem), e a área útil do desenho fica
// em 12, 20 e 28 px. Este teste trava o padding: mudar o `icon.styles.ts` sem rever a tabela falha aqui.
const TABELA = [
  { size: 'sm', caixa: 16, util: 12 },
  { size: 'md', caixa: 24, util: 20 },
  { size: 'lg', caixa: 32, util: 28 },
] as const;
const RESPIRO = 2;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.style.fontSize = '';
});
async function criar(size: string): Promise<TgIcon> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = `<tg-icon name="eye" size="${size}"></tg-icon>`;
  document.body.append(conteiner);
  criados.push(conteiner);
  const icone = conteiner.querySelector('tg-icon')!;
  await icone.updateComplete;
  return icone;
}
/** Área útil do desenho: a caixa do svg menos o padding de cada lado, em px. */
function medir(icone: TgIcon) {
  const svg = icone.shadowRoot!.querySelector('svg')!;
  const css = getComputedStyle(svg);
  const caixa = svg.getBoundingClientRect();
  const lados = [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(parseFloat);
  return { caixa: { largura: caixa.width, altura: caixa.height }, lados, util: { largura: caixa.width - lados[1]! - lados[3]!, altura: caixa.height - lados[0]! - lados[2]! } };
}

describe('HIST-28 área útil do <tg-icon> (respiro de 2 px)', () => {
  for (const { size, caixa, util } of TABELA) {
    it(`${size}: caixa de ${caixa} px, 2 px de respiro por lado e área útil de ${util} px`, async () => {
      const m = medir(await criar(size));
      expect([m.caixa.largura, m.caixa.altura]).toEqual([caixa, caixa]);
      expect(m.lados).toEqual([RESPIRO, RESPIRO, RESPIRO, RESPIRO]);
      expect([m.util.largura, m.util.altura]).toEqual([util, util]);
    });
  }

  it('o padrão (sem size) é o md: 24 px de caixa e 20 px de área útil', async () => {
    const conteiner = document.createElement('div');
    conteiner.innerHTML = '<tg-icon name="eye"></tg-icon>';
    document.body.append(conteiner);
    criados.push(conteiner);
    const icone = conteiner.querySelector('tg-icon')!;
    await icone.updateComplete;
    const m = medir(icone);
    expect([m.caixa.largura, m.util.largura]).toEqual([24, 20]);
  });

  it('o respiro é em rem: acompanha a fonte base do navegador (A11y), mantendo a proporção da tabela', async () => {
    document.documentElement.style.fontSize = '20px';
    const m = medir(await criar('md'));
    // Base de 20 px: caixa de 1,5rem = 30 px e respiro de 0,125rem = 2,5 px, área útil de 25 px.
    expect([m.caixa.largura, m.lados[0], m.util.largura]).toEqual([30, 2.5, 25]);
  });
});
