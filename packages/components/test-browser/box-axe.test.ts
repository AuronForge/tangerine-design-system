import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/box.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-48 (CT-48.09): axe sem violações em cada tema e modo, com todos os fundos.
const html = ['none', 'default', 'subtle'].map((s) => `<tg-box padding="md" surface="${s}">Texto da caixa <a href="#x">com link</a></tg-box>`).join('');

describe('HIST-48 axe do <tg-box>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-box')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
