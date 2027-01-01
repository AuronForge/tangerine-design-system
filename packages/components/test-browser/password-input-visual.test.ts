/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/password-input.js';
import type { TgPasswordInput } from '../src/password-input.js';

// HIST-53: regressão visual do Password Input por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente. Estados: vazio com dica, preenchido oculto, revelado, erro e desabilitado.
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

const ESTADOS = [
  '<tg-password-input label="Senha" name="a" hint="Mínimo de 8 caracteres"></tg-password-input>',
  '<tg-password-input label="Senha" name="b" value="segredo123"></tg-password-input>',
  '<tg-password-input label="Senha" name="c" value="segredo123" revealed></tg-password-input>',
  '<tg-password-input label="Senha" name="d" required invalid error-message="A senha é obrigatória"></tg-password-input>',
  '<tg-password-input label="Senha" name="e" value="segredo123" disabled></tg-password-input>',
].join('');

describe.skipIf(!ligado)('HIST-53 regressão visual do <tg-password-input>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: estados`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.documentElement.lang = 'pt-BR';
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:20px;padding:24px;width:360px;background:var(--tg-color-surface)';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgPasswordInput>('tg-password-input')].map((c) => c.updateComplete));
        await document.fonts.load('400 16px Geist');
        await document.fonts.load('500 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`password-input-tema-${tema}-${modo}`);
      });
    }
  }
});
