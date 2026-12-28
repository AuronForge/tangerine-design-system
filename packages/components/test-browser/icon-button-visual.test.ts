/// <reference types="@vitest/browser-playwright" />
import { describe, expect } from 'vitest';
import '../src/icon-button.js';
import { porTemaEModo } from './icon-quadro.js';
import { userEvent } from 'vitest/browser';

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
    await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
    await expect(quadro).toMatchScreenshot(`icon-button-${chave}`);
  });
});

// Condição do Product Designer (25/12): coluna de foco (anel de 2 px) na referência do Tema A claro. Só um elemento tem foco por vez,
// então cada imagem mostra o quadro com um botão focado: sm preenchido, md contorno e lg texto (todos os tamanhos e tipos aparecem com anel).
const quadroDeFoco = ['filled', 'outlined', 'text']
  .map(
    (v) =>
      `<div style="display:flex;gap:16px;align-items:center">${['sm', 'md', 'lg'].map((t) => `<tg-icon-button id="${v}-${t}" icon="xmark" label="Fechar" color="primary" variant="${v}" size="${t}"></tg-icon-button>`).join('')}</div>`,
  )
  .join('');
const FOCADOS = [
  ['filled-sm', 'foco-sm'],
  ['outlined-md', 'foco-md'],
  ['text-lg', 'foco-lg'],
] as const;

describe.skipIf(!ligado)('HIST-31 foco do <tg-icon-button> (Tema A, modo claro)', () => {
  porTemaEModo('anel de foco de 2 px', { html: quadroDeFoco, estilo }, async (quadro, chave) => {
    if (chave !== 'tema-a-light') return;
    await Promise.all([...quadro.querySelectorAll('tg-icon-button')].map((b) => (b as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    for (const [id, nome] of FOCADOS) {
      const botao = quadro.querySelector<HTMLElement>(`#${id}`)!;
      botao.focus();
      expect(botao.shadowRoot!.activeElement).not.toBeNull();
      await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
      await expect(quadro).toMatchScreenshot(`icon-button-${chave}-${nome}`);
    }
  });
});
