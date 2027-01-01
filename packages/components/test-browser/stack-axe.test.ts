import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/stack.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-49 (CT-49.10): axe sem violações em cada tema e modo, em coluna e em linha.
const html = ['column', 'row'].map((d) => `<tg-stack direction="${d}" wrap><span>Primeiro item</span><a href="#x">Item com link</a></tg-stack>`).join('');

describe('HIST-49 axe do <tg-stack>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-stack')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
