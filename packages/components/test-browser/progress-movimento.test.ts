import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands as comandos } from 'vitest/browser';
import type { TgProgress } from '../src/progress.js';

// HIST-40 (CT-40.09): parada total com `prefers-reduced-motion: reduce`. Arquivo próprio porque a preferência precisa valer antes de o componente
// carregar: o WebKit não reavalia a media query da folha de estilo já usada em outro elemento quando a emulação muda no meio da página.
const movimentoReduzido = (ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)['movimentoReduzido']!(ativo);
const criados: HTMLElement[] = [];
async function criar(atributos: string): Promise<TgProgress> {
  const caixa = document.createElement('div');
  caixa.innerHTML = `<tg-progress ${atributos}></tg-progress>`;
  document.body.append(caixa);
  criados.push(caixa);
  const el = caixa.firstElementChild as TgProgress;
  await el.updateComplete;
  return el;
}
const parte = (el: TgProgress, seletor: string) => getComputedStyle(el.shadowRoot!.querySelector(seletor)!);

beforeAll(async () => {
  await movimentoReduzido(true);
  await import('../src/progress.js');
});
afterEach(() => criados.splice(0).forEach((c) => c.remove()));
afterAll(() => movimentoReduzido(false));

describe('HIST-40 movimento reduzido', () => {
  it('a preferência está ativa', () => {
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
  });
  it('o indeterminado mostra o arco de 25% parado, sem animação', async () => {
    const el = await criar('label="Enviando"');
    expect(el.shadowRoot!.getAnimations()).toEqual([]);
    expect(parte(el, 'svg').animationName).toBe('none');
    expect(el.shadowRoot!.querySelector('[part=indicator]')!.getAttribute('stroke-dasharray')).toBe('25 100');
  });
  it('o determinado muda de valor sem transição', async () => {
    const el = await criar('label="Enviando" value="10"');
    el.shadowRoot!.getAnimations(); // força o cálculo de estilo antes da mudança
    el.value = 90;
    await el.updateComplete;
    expect(el.shadowRoot!.getAnimations()).toEqual([]);
    expect(parte(el, '[part=indicator]').transitionDuration).toBe('0s');
  });
});
