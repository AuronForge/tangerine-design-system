/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/chip.js';
import type { TgChip } from '../src/chip.js';

// HIST-39 (CA1, CA5): regressão visual do Chip por tema e modo. Mesmas regras do Button: só com TG_VISUAL=1 (CI, Chromium) e
// referências geradas pelo workflow "atualizar-referencias-visuais", nunca localmente. Estados no quadro: estático, de seleção (sem e com seleção), de remoção e desabilitado, nas duas variantes e nos dois tamanhos. Foco e hover aparecem em quadros próprios no Tema A claro (um elemento por vez).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(async () => {
  // O ponteiro é da página e sobrevive ao arquivo: sem tirá-lo daqui, o próximo teste visual (o do Button claro) renderiza um elemento em hover.
  await userEvent.unhover(document.body);
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.documentElement.removeAttribute('lang');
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
  // O texto "obrigatório" vem do catálogo: sem `lang` fixo a referência dependeria do idioma do runner.
  document.documentElement.lang = 'pt-BR';
  document.body.style.background = 'var(--tg-color-surface)';
  const quadro = document.createElement('main');
  quadro.style.cssText = 'display:grid;gap:20px;padding:24px;width:420px;background:var(--tg-color-surface)';
  quadro.innerHTML = html;
  document.body.append(quadro);
  criados.push(quadro);
  await Promise.all([...quadro.querySelectorAll<TgChip>('tg-chip')].map((c) => c.updateComplete));
  await document.fonts.load('400 16px Geist');
  await document.fonts.load('500 14px Geist');
  await document.fonts.ready;
  expect([...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded'), 'a fonte Geist não carregou').toBe(true);
  return quadro;
}

const ESTADOS = `
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <tg-chip label="Estático"></tg-chip>
    <tg-chip label="Preenchido" variant="filled"></tg-chip>
    <tg-chip label="Pequeno" size="sm"></tg-chip>
    <tg-chip label="Pequeno preenchido" size="sm" variant="filled"></tg-chip>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <tg-chip label="Seleção" selectable></tg-chip>
    <tg-chip label="Selecionado" selectable selected></tg-chip>
    <tg-chip label="Preenchido" selectable variant="filled"></tg-chip>
    <tg-chip label="Selecionado" selectable selected variant="filled"></tg-chip>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <tg-chip label="Remoção" removable></tg-chip>
    <tg-chip label="Remoção" removable variant="filled"></tg-chip>
    <tg-chip label="Pequeno" removable size="sm"></tg-chip>
    <tg-chip label="Pequeno" removable size="sm" variant="filled"></tg-chip>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <tg-chip label="Desabilitado" disabled></tg-chip>
    <tg-chip label="Seleção" selectable disabled></tg-chip>
    <tg-chip label="Remoção" removable disabled></tg-chip>
    <tg-chip label="Preenchido" variant="filled" disabled></tg-chip>
  </div>`;
describe.skipIf(!ligado)('HIST-39 regressão visual do <tg-chip>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: estados`, async () => {
        const quadro = await montar(css, modo, ESTADOS);
        await userEvent.unhover(document.body); // o ponteiro vai para o canto (0, 0), fora do quadro
        await expect(quadro).toMatchScreenshot(`chip-tema-${tema}-${modo}`);
      });
    }
  }

  it('tema A, modo claro: foco (anel de 2 px)', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    quadro.querySelectorAll<TgChip>('tg-chip')[4]!.shadowRoot!.querySelector<HTMLElement>('[part=base]')!.focus({ focusVisible: true }); // o foco vai para o botão interno, não para o host
    await userEvent.unhover(document.body); // o ponteiro vai para o canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot('chip-tema-a-light-foco');
  });

  it('tema A, modo claro: hover', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    await userEvent.hover(quadro.querySelectorAll<TgChip>('tg-chip')[4]!);
    await expect(quadro).toMatchScreenshot('chip-tema-a-light-hover');
  });
});
