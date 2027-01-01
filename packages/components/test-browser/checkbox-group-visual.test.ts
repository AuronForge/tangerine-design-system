/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/checkbox-group.js';
import type { TgCheckboxGroup } from '../src/checkbox-group.js';

// HIST-55: regressão visual do Checkbox Group por tema e modo. Só com TG_VISUAL=1 (CI, Chromium), com referências geradas pelo workflow
// "atualizar-referencias-visuais", nunca localmente.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const ligado = import.meta.env['TG_VISUAL'] === '1';

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

const caixas = '<tg-checkbox value="a" label="Esporte" checked></tg-checkbox><tg-checkbox value="b" label="Música"></tg-checkbox>';
const ESTADOS = [
  `<tg-checkbox-group lang="pt-BR" label="Interesses" select-all hint="Escolha quantas quiser">${caixas}</tg-checkbox-group>`,
  `<tg-checkbox-group lang="pt-BR" label="Com erro" invalid error-message="Selecione ao menos uma opção" orientation="horizontal">${caixas}</tg-checkbox-group>`,
  `<tg-checkbox-group lang="pt-BR" label="Desabilitado" disabled>${caixas}</tg-checkbox-group>`,
].join('');

describe.skipIf(!ligado)('HIST-55 regressão visual do <tg-checkbox-group>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: estados do grupo`, async () => {
        const estilo = document.createElement('style');
        estilo.textContent = fontsCss + tokensCss + css;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:8px;padding:16px;width:320px;background:var(--tg-color-surface-raised);color:var(--tg-color-text-primary);font:14px/20px Geist';
        quadro.innerHTML = ESTADOS;
        document.body.append(quadro);
        criados.push(estilo, quadro);
        await Promise.all([...quadro.querySelectorAll<TgCheckboxGroup>('tg-checkbox-group')].map((c) => c.updateComplete));
        await document.fonts.load('400 14px Geist');
        await document.fonts.ready;
        await expect(quadro).toMatchScreenshot(`checkbox-group-tema-${tema}-${modo}`);
      });
    }
  }
});
