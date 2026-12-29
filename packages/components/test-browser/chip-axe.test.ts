import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/chip.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-39: axe sem violações em cada tema e modo, nos três modos e nos estados do chip.
const chips = [
  '<tg-chip label="Estático"></tg-chip>',
  '<tg-chip label="Estático preenchido" variant="filled"></tg-chip>',
  '<tg-chip label="Pequeno" size="sm"></tg-chip>',
  '<tg-chip label="Seleção" selectable></tg-chip>',
  '<tg-chip label="Selecionado" selectable selected></tg-chip>',
  '<tg-chip label="Selecionado preenchido" variant="filled" selectable selected></tg-chip>',
  '<tg-chip label="Remoção" removable></tg-chip>',
  '<tg-chip label="Remoção pequena" size="sm" variant="filled" removable></tg-chip>',
  '<tg-chip label="Desabilitado" disabled></tg-chip>',
  '<tg-chip label="Seleção desabilitada" selectable disabled></tg-chip>',
  '<tg-chip label="Remoção desabilitada" removable disabled></tg-chip>',
];
const html = chips.map((c) => `<div style="margin-bottom:12px">${c}</div>`).join('');

describe('HIST-39 axe do <tg-chip>', () => {
  porTemaEModo('zero violações, com nome e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-chip')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
