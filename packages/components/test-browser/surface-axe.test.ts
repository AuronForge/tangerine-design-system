import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/surface.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-52: axe sem violações em cada tema e modo, com todos os fundos e elevações (a borda de 1 px dá o contorno no escuro).
const html = ['none', 'raised', 'subtle'].flatMap((s) => ['none', 'low', 'high'].map((e) => `<tg-surface surface="${s}" elevation="${e}">Texto do cartão <a href="#x">com link</a></tg-surface>`)).join('');

describe('HIST-52 axe do <tg-surface>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-surface')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
