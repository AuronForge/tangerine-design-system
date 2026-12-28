/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/text-input.js';
import type { TgTextInput } from '../src/text-input.js';

// HIST-32, CT-32.18 (CA3): regressão visual do Text Input por tema e modo. Mesmas regras do Button: só com TG_VISUAL=1 (CI, Chromium) e
// referências geradas pelo workflow "atualizar-referencias-visuais", nunca localmente. Estados no quadro: vazio, preenchido, obrigatório
// com dica, erro, desabilitado e somente leitura. Foco e hover aparecem em quadros próprios no Tema A claro (um elemento por vez).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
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
  await Promise.all([...quadro.querySelectorAll<TgTextInput>('tg-text-input')].map((c) => c.updateComplete));
  await document.fonts.load('400 16px Geist');
  await document.fonts.load('500 14px Geist');
  await document.fonts.ready;
  expect([...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded'), 'a fonte Geist não carregou').toBe(true);
  return quadro;
}

const ESTADOS = `
  <tg-text-input label="Vazio" placeholder="Digite aqui"></tg-text-input>
  <tg-text-input label="Preenchido" value="Ana Souza"></tg-text-input>
  <tg-text-input label="Obrigatório com dica" required hint="Como no documento" placeholder="Nome completo"></tg-text-input>
  <tg-text-input label="Com erro" invalid error-message="Informe um e-mail válido" value="ana@"></tg-text-input>
  <tg-text-input label="Desabilitado" value="não editável" disabled></tg-text-input>
  <tg-text-input label="Somente leitura" value="valor fixo" readonly></tg-text-input>`;

describe.skipIf(!ligado)('HIST-32 regressão visual do <tg-text-input>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: estados`, async () => {
        const quadro = await montar(css, modo, ESTADOS);
        await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
        await expect(quadro).toMatchScreenshot(`text-input-tema-${tema}-${modo}`);
      });
    }
  }

  it('tema A, modo claro: foco (anel de 2 px)', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    quadro.querySelector<TgTextInput>('tg-text-input')!.focus();
    await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot('text-input-tema-a-light-foco');
  });

  it('tema A, modo claro: hover', async () => {
    const quadro = await montar('', 'light', ESTADOS);
    await userEvent.hover(quadro.querySelectorAll<TgTextInput>('tg-text-input')[1]!);
    await expect(quadro).toMatchScreenshot('text-input-tema-a-light-hover');
  });
});
