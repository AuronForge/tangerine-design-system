/// <reference types="vite/client" />
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import tokens from '@auronforge/tangerine-tokens/tokens.json';
import '../src/container.js';
import type { TgContainer } from '../src/container.js';
import { estilos } from '../src/container/container.styles.js';

// HIST-51: cenários CT-51.01 a CT-51.08.
const criados: Element[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});
async function criar(marcacao: string): Promise<TgContainer> {
  const estilo = document.createElement('style');
  estilo.textContent = `${tokensCss} body { margin: 0 }`;
  const caixa = document.createElement('div');
  caixa.innerHTML = marcacao;
  document.head.append(estilo);
  document.body.append(caixa);
  criados.push(estilo, caixa);
  const el = caixa.querySelector('tg-container') as TgContainer;
  await el.updateComplete;
  return el;
}
type Breakpoints = { modes: { light: { breakpoint: Record<string, { $value: { value: number } }> } } };
const BREAKPOINTS = (tokens as unknown as Breakpoints).modes.light.breakpoint;

describe('HIST-51 <tg-container>', () => {
  it('CT-51.01: cada size limita a caixa, com o padding, e a centraliza', async () => {
    const { innerWidth: l, innerHeight: a } = window;
    try {
      await page.viewport(1400, 600);
      for (const [atributo, largura] of [['', 1024], ['size="sm"', 640], ['size="md"', 768], ['size="lg"', 1024], ['size="xl"', 1280]] as const) {
        const r = (await criar(`<tg-container ${atributo}>a</tg-container>`)).getBoundingClientRect();
        expect([r.width, r.left], atributo).toEqual([largura, (document.body.clientWidth - largura) / 2]);
      }
      const total = await criar('<tg-container size="full">a</tg-container>');
      expect(total.getBoundingClientRect().width).toBe(document.body.clientWidth);
    } finally {
      await page.viewport(l, a);
    }
  });

  it('CT-51.02: as larguras do CSS são os breakpoint.* dos tokens', () => {
    for (const nome of ['sm', 'md', 'lg', 'xl']) expect(estilos.cssText, nome).toContain(`${BREAKPOINTS[nome]!.$value.value / 16}rem)`);
  });

  it('CT-51.03: a 320 px há 16 px de cada lado e nenhuma rolagem', async () => {
    const { innerWidth: l, innerHeight: a } = window;
    try {
      await page.viewport(320, 600);
      const el = await criar('<tg-container><div>a</div></tg-container>');
      const filho = el.firstElementChild!.getBoundingClientRect();
      expect([filho.left, el.getBoundingClientRect().width - filho.right]).toEqual([16, 16]);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    } finally {
      await page.viewport(l, a);
    }
  });

  it('CT-51.04: --tg-container-max-width substitui a largura do size', async () => {
    const el = await criar('<tg-container size="xl" style="--tg-container-max-width: 200px">a</tg-container>');
    expect(el.getBoundingClientRect().width).toBe(200);
  });

  it('CT-51.05: size fora da lista avisa e vale lg', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await criar('<tg-container size="2xl">a</tg-container>');
    expect([el.size, aviso.mock.calls.length]).toEqual(['lg', 1]);
  });

  it('CT-51.06 a CT-51.08: sem role nem tabindex, e hidden não ocupa espaço', async () => {
    const el = await criar('<tg-container hidden><main>a</main></tg-container>');
    expect([el.getAttribute('role'), el.getAttribute('tabindex'), getComputedStyle(el).display]).toEqual([null, null, 'none']);
  });
});
