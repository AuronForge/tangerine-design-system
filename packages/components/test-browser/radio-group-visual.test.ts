/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/radio-group.js';
import type { TgRadioGroup } from '../src/radio-group.js';

// HIST-34, CT-34.13 (CA3): regressão visual do Radio Group por tema e modo. Mesmas regras do Button: só com TG_VISUAL=1 (CI, Chromium) e
// referências geradas pelo workflow "atualizar-referencias-visuais", nunca localmente. Estados no quadro: sem escolha, com escolha, obrigatório com dica,
// erro, horizontal, desabilitado e uma opção desabilitada. Foco e hover aparecem em quadros próprios no Tema A claro (um elemento por vez).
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
  quadro.style.cssText = 'display:grid;gap:20px;padding:24px;width:360px;background:var(--tg-color-surface)';
  quadro.innerHTML = html;
  document.body.append(quadro);
  criados.push(quadro);
  await Promise.all([...quadro.querySelectorAll<HTMLElement & { updateComplete: Promise<boolean> }>('tg-radio-group, tg-radio')].map((c) => c.updateComplete));
  await document.fonts.load('400 16px Geist');
  await document.fonts.load('500 14px Geist');
  await document.fonts.ready;
  expect([...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded'), 'a fonte Geist não carregou').toBe(true);
  return quadro;
}

const R = '<tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio><tg-radio value="c">Empresa</tg-radio>';
const ESTADOS = `
  <tg-radio-group label="Sem escolha">${R}</tg-radio-group>
  <tg-radio-group label="Com escolha" value="b">${R}</tg-radio-group>
  <tg-radio-group label="Obrigatório com dica" required hint="Você pode mudar depois">${R}</tg-radio-group>
  <tg-radio-group label="Com erro" invalid error-message="Escolha um plano">${R}</tg-radio-group>
  <tg-radio-group label="Horizontal" orientation="horizontal" value="a">${R}</tg-radio-group>
  <tg-radio-group label="Desabilitado" disabled value="a">${R}</tg-radio-group>
  <tg-radio-group label="Uma opção desabilitada" value="a"><tg-radio value="a">Básico</tg-radio><tg-radio value="b" disabled>Pro</tg-radio></tg-radio-group>`;

describe.skipIf(!ligado)('HIST-34 regressão visual do <tg-radio-group>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: estados`, async () => {
        const quadro = await montar(css, modo, ESTADOS);
        await userEvent.unhover(document.body); // o ponteiro vai para o canto (0, 0), fora do quadro
        await expect(quadro).toMatchScreenshot(`radio-group-tema-${tema}-${modo}`);
      });
    }
  }

  it('tema A, modo claro: foco (anel de 2 px)', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    quadro.querySelector<TgRadioGroup>('tg-radio-group')!.focus();
    await userEvent.unhover(document.body); // o ponteiro vai para o canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot('radio-group-tema-a-light-foco');
  });

  it('tema A, modo claro: hover', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    await userEvent.hover(quadro.querySelector('tg-radio')!);
    await expect(quadro).toMatchScreenshot('radio-group-tema-a-light-hover');
  });
});
