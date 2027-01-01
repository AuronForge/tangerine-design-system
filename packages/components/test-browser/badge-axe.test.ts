import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/badge.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-38: axe sem violações em cada tema e modo, nas quatro cores, nos dois tamanhos, com contagem, ponto e nome acessível.
const cores = ['primary', 'secondary', 'tertiary', 'neutral'];
const badges = [
  ...cores.flatMap((c) => [`<tg-badge color="${c}" label="Novo"></tg-badge>`, `<tg-badge color="${c}" size="sm" count="7"></tg-badge>`, `<tg-badge color="${c}" count="120"></tg-badge>`]),
  '<tg-badge accessible-label="Há novidades"></tg-badge>',
  '<tg-badge></tg-badge>',
  '<button type="button" style="color:inherit;background:transparent;border:1px solid currentColor">Mensagens <tg-badge count="3" accessible-label="3 não lidas"></tg-badge></button>',
];
const html = badges.map((b) => `<div style="margin-bottom:12px">${b}</div>`).join('');

describe('HIST-38 axe do <tg-badge>', () => {
  porTemaEModo('zero violações, com nome e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-badge')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
