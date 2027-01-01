import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/container.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-51 (CT-51.09): axe sem violações em cada tema e modo.
const html = '<tg-container size="sm"><h1>Título</h1><a href="#x">Um link</a></tg-container>';

describe('HIST-51 axe do <tg-container>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-container')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
