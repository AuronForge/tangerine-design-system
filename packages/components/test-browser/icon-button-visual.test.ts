/// <reference types="@vitest/browser-playwright" />
import { describe, expect } from 'vitest';
import '../src/icon-button.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-31: regressão visual por pixel, por tema e modo. Mesmas regras do icon-visual.test.ts: só com TG_VISUAL=1 (CI, Chromium) e
// referências geradas pelo workflow "atualizar-referencias-visuais", nunca na máquina local. Sem texto no quadro, então a fonte
// do runner não influencia a imagem. Três cores x três variantes (linhas), três tamanhos (colunas) e uma linha desabilitada.
const ligado = import.meta.env['TG_VISUAL'] === '1';
const estilo = 'display:grid;gap:12px;box-sizing:border-box;padding:16px;width:380px';
const linha = (c: string, v: string, extra = '') =>
  `<div style="display:flex;gap:16px;align-items:center">${['sm', 'md', 'lg'].map((t) => `<tg-icon-button icon="xmark" label="Fechar" color="${c}" variant="${v}" size="${t}" ${extra}></tg-icon-button>`).join('')}</div>`;
const html =
  ['primary', 'secondary', 'tertiary'].flatMap((c) => ['filled', 'outlined', 'text'].map((v) => linha(c, v))).join('') +
  ['filled', 'outlined', 'text'].map((v) => linha('primary', v, 'disabled')).join('');

describe.skipIf(!ligado)('HIST-31 regressão visual do <tg-icon-button>', () => {
  porTemaEModo('cores, variantes, tamanhos e desabilitado', { html, estilo }, async (quadro, chave) => {
    await Promise.all([...quadro.querySelectorAll('tg-icon-button')].map((b) => (b as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    await expect(quadro).toMatchScreenshot(`icon-button-${chave}`);
  });
});
