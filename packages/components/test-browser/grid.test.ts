/// <reference types="vite/client" />
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import tokens from '@auronforge/tangerine-tokens/tokens.json';
import '../src/grid.js';
import type { TgGrid, TgGridItem } from '../src/grid.js';
import { estilos } from '../src/grid/grid.styles.js';

// HIST-50: contrato DA-52, 52d e 52e.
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
async function criar(marcacao: string): Promise<TgGrid> {
  const caixa = document.createElement('div');
  caixa.innerHTML = marcacao;
  document.body.append(caixa);
  criados.push(caixa);
  await Promise.all([...caixa.querySelectorAll<TgGrid | TgGridItem>('tg-grid, tg-grid-item')].map((c) => c.updateComplete));
  return caixa.querySelector('tg-grid') as TgGrid;
}
const largura = (el: Element) => Math.round(el.getBoundingClientRect().width);
const vao = (el: Element) => getComputedStyle(el).columnGap;

describe('HIST-50 <tg-grid>', () => {
  it('padrões: 12 colunas iguais e vão md', async () => {
    injetar(tokensCss);
    const el = await criar('<tg-grid style="width:1376px"><div>a</div><div>b</div></tg-grid>');
    expect([el.columns, el.gap, vao(el)]).toEqual([12, 'md', '16px']);
    expect([...el.children].map(largura)).toEqual([100, 100]);
  });

  it('cada span de 1 a 12 ocupa a largura esperada', async () => {
    injetar(tokensCss);
    for (let span = 1; span <= 12; span++) {
      const el = await criar(`<tg-grid style="width:1376px"><tg-grid-item span="${span}">a</tg-grid-item></tg-grid>`);
      expect(largura(el.firstElementChild!), `span ${span}`).toBe(span * 100 + (span - 1) * 16);
    }
  });

  it('span maior que columns é limitado, com aviso', async () => {
    injetar(tokensCss);
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await criar('<tg-grid columns="3" style="width:300px"><tg-grid-item span="8">a</tg-grid-item></tg-grid>');
    expect(largura(el.firstElementChild!)).toBe(300);
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('aviso de span: só no filho direto, com columns válido, e de novo quando columns muda', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await criar('<tg-grid columns="0"><tg-grid-item span="4">a</tg-grid-item></tg-grid>');
    expect(aviso).toHaveBeenCalledTimes(1); // só o columns inválido
    aviso.mockClear();
    await criar('<tg-grid columns="2"><div><tg-grid-item span="8">a</tg-grid-item></div></tg-grid>');
    expect(aviso).not.toHaveBeenCalled();
    const el = await criar('<tg-grid columns="6"><tg-grid-item span="4">a</tg-grid-item></tg-grid>');
    expect(aviso).not.toHaveBeenCalled();
    el.columns = 2;
    await el.updateComplete;
    await (el.firstElementChild as TgGridItem).updateComplete;
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('grade dentro de outra não herda columns, e item não herda span', async () => {
    injetar(tokensCss);
    const el = await criar('<tg-grid columns="2" gap="none" style="width:1200px"><tg-grid-item span="2"><tg-grid gap="none"><tg-grid-item>a</tg-grid-item></tg-grid></tg-grid-item></tg-grid>');
    expect(largura(el.querySelector('tg-grid-item tg-grid-item')!)).toBe(100);
  });

  it('valor fora da faixa avisa e vale o padrão', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await criar('<tg-grid columns="13" gap="2xl"><tg-grid-item span="0">a</tg-grid-item></tg-grid>');
    expect([el.columns, el.gap, (el.firstElementChild as TgGridItem).span]).toEqual([12, 'md', 1]);
    expect(aviso).toHaveBeenCalledTimes(3);
  });

  it('DA-52e: abaixo de 640 px o vão xl vale sm, sem rolagem a 320 px', async () => {
    injetar(tokensCss);
    const { innerWidth: l, innerHeight: a } = window;
    try {
      await page.viewport(320, 600);
      const el = await criar(`<tg-grid gap="xl">${'<div>a</div>'.repeat(12)}</tg-grid>`);
      expect(vao(el)).toBe('8px');
      expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
      await page.viewport(640, 600);
      expect(vao(el)).toBe('32px');
    } finally {
      await page.viewport(l, a);
    }
  });

  it('o ponto de corte no CSS é o breakpoint.sm dos tokens', () => {
    const px = (tokens as unknown as { modes: { light: { breakpoint: { sm: { $value: { value: number } } } } } }).modes.light.breakpoint.sm.$value.value;
    expect(estilos.cssText).toContain(`(max-width: ${px - 0.02}px)`);
  });

  it('sem role nem tabindex, e hidden não ocupa espaço', async () => {
    const el = await criar('<tg-grid hidden><tg-grid-item>a</tg-grid-item></tg-grid>');
    expect([el.getAttribute('role'), el.getAttribute('tabindex'), getComputedStyle(el).display]).toEqual([null, null, 'none']);
  });
});
