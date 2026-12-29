import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands as comandos } from 'vitest/browser';
import type { TgSkeleton } from '../src/skeleton.js';

// HIST-41 (CT-41.06): parada total com `prefers-reduced-motion: reduce`. Arquivo próprio porque a preferência precisa valer antes de o componente
// carregar: o WebKit não reavalia a media query da folha de estilo já usada em outro elemento quando a emulação muda no meio da página.
const movimentoReduzido = (ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)['movimentoReduzido']!(ativo);
const criados: HTMLElement[] = [];
async function criar(atributos: string): Promise<TgSkeleton> {
  const caixa = document.createElement('div');
  caixa.innerHTML = `<tg-skeleton ${atributos}></tg-skeleton>`;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.firstElementChild as TgSkeleton;
  await el.updateComplete;
  return el;
}
const parte = (el: TgSkeleton, seletor: string) => getComputedStyle(el.shadowRoot!.querySelector(seletor)!);

beforeAll(async () => {
  await movimentoReduzido(true);
  await import('../src/skeleton.js');
});
afterEach(() => criados.splice(0).forEach((c) => c.remove()));
afterAll(() => movimentoReduzido(false));

describe('HIST-41 movimento reduzido', () => {
  it('a preferência está ativa', () => {
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
  });
  for (const atributos of ['lines="2"', 'variant="rect" style="height:40px"', 'variant="circle" style="width:40px"']) {
    it(`sem animação, transição nem brilho: ${atributos}`, async () => {
      const el = await criar(atributos);
      expect(el.shadowRoot!.getAnimations()).toEqual([]);
      const e = parte(el, '[part=base]');
      expect([e.animationName, e.transitionDuration, e.backgroundImage]).toEqual(['none', '0s', 'none']);
    });
  }
});
