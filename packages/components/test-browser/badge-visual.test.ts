/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/badge.js';
import type { TgBadge } from '../src/badge.js';

// HIST-38 (CA1): regressão visual do Badge por tema e modo. Mesmas regras do Button e do Chip: só com TG_VISUAL=1 (CI, Chromium) e
// referências geradas pelo workflow "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(async () => {
  await userEvent.unhover(document.body);
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});
function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}
async function montar(css: string, modo: string, html: string): Promise<HTMLElement> {
  injetar(fontsCss);
  injetar(tokensCss);
  if (css) injetar(css);
  document.documentElement.setAttribute('data-tg-mode', modo);
  document.body.style.background = 'var(--tg-color-surface)';
  const quadro = document.createElement('main');
  quadro.style.cssText = 'display:grid;gap:16px;padding:24px;width:420px;background:var(--tg-color-surface)';
  quadro.innerHTML = html;
  document.body.append(quadro);
  criados.push(quadro);
  await Promise.all([...quadro.querySelectorAll<TgBadge>('tg-badge')].map((c) => c.updateComplete));
  await document.fonts.load('500 14px Geist');
  await document.fonts.load('500 12px Geist');
  await document.fonts.ready;
  expect([...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded'), 'a fonte Geist não carregou').toBe(true);
  return quadro;
}

const linha = (atributos: string) => `<div style="display:flex;gap:8px;align-items:center">${['primary', 'secondary', 'tertiary', 'neutral'].map((c) => `<tg-badge color="${c}" ${atributos}></tg-badge>`).join('')}</div>`;
const ESTADOS = [linha('label="Novo"'), linha('label="Novo" size="sm"'), linha('count="7"'), linha('count="7" size="sm"'), linha('count="120"'), linha('count="120" size="sm"'), linha('accessible-label="Ponto"'), linha('accessible-label="Ponto" size="sm"')].join('');

describe.skipIf(!ligado)('HIST-38 regressão visual do <tg-badge>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: cores, tamanhos, contagem e ponto`, async () => {
        const quadro = await montar(css, modo, ESTADOS);
        await userEvent.unhover(document.body);
        await expect(quadro).toMatchScreenshot(`badge-tema-${tema}-${modo}`);
      });
    }
  }
});
