/// <reference types="@vitest/browser-playwright" />
import { describe, expect } from 'vitest';
import { ICONES_INTERNOS } from '../src/icon/icones-internos.js';
import { TAMANHOS, porTemaEModo } from './icon-quadro.js';
import { userEvent } from 'vitest/browser';

// HIST-28: regressão visual dos ícones internos, nos três tamanhos, por tema e modo. Mesmas regras do button-visual.test.ts:
// só com TG_VISUAL=1 (CI, Chromium), e as referências saem do workflow "atualizar-referencias-visuais", nunca da máquina local.
// O quadro cabe na janela padrão do Vitest (414 px): o que passa dela sai cortado na imagem. Sem texto no quadro: a fonte do
// runner não influencia a imagem.
const ligado = import.meta.env['TG_VISUAL'] === '1';
const estilo = 'display:grid;gap:16px;box-sizing:border-box;padding:16px;width:380px';
const html = TAMANHOS.map((t) => `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${ICONES_INTERNOS.map(({ name }) => `<tg-icon name="${name}" size="${t}"></tg-icon>`).join('')}</div>`).join('');

describe.skipIf(!ligado)('HIST-28 regressão visual do <tg-icon>', () => {
  porTemaEModo('ícones internos em sm, md e lg', { html, estilo }, async (quadro, chave) => {
    await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot(`icon-${chave}`);
  });
});
