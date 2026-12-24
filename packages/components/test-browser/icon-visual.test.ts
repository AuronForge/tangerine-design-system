/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/icon.js';
import { ICONES_INTERNOS } from '../src/icon/icones-internos.js';

// HIST-28: regressão visual dos ícones internos, nos três tamanhos, por tema e modo. Mesmas regras do button-visual.test.ts:
// só com TG_VISUAL=1 (CI, Chromium), e as referências saem do workflow "atualizar-referencias-visuais", nunca da máquina local.
// O quadro cabe na janela padrão do Vitest (414 px): o que passa dela sai cortado na imagem. Sem texto no quadro: a fonte do runner não influencia a imagem.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const TAMANHOS = ['sm', 'md', 'lg'] as const;

const criados: HTMLElement[] = [];
afterEach(() => {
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

const ligado = import.meta.env['TG_VISUAL'] === '1';

describe.skipIf(!ligado)('HIST-28 regressão visual do <tg-icon>', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: ícones internos em sm, md e lg`, async () => {
        injetar(tokensCss);
        if (css) injetar(css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:16px;box-sizing:border-box;padding:16px;width:380px;color:var(--tg-color-text-primary);background:var(--tg-color-surface)';
        quadro.innerHTML = TAMANHOS.map((t) => `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${ICONES_INTERNOS.map(({ name }) => `<tg-icon name="${name}" size="${t}"></tg-icon>`).join('')}</div>`).join('');
        document.body.append(quadro);
        criados.push(quadro);
        await Promise.all([...quadro.querySelectorAll('tg-icon')].map((i) => i.updateComplete));
        await expect(quadro).toMatchScreenshot(`icon-tema-${tema}-${modo}`);
      });
    }
  }
});
