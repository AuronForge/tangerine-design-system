import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/grid.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-50: axe sem violações em cada tema e modo, com colunas e spans.
const html = '<tg-grid columns="3"><tg-grid-item span="2">Primeiro item</tg-grid-item><a href="#x">Item com link</a></tg-grid>';

describe('HIST-50 axe do <tg-grid>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-grid, tg-grid-item')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
