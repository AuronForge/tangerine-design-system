import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/switch.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-35 (CT-35.12): axe sem violações em cada tema e modo, nos estados do switch.
const campos = [
  '<tg-switch label="Notificações"></tg-switch>',
  '<tg-switch label="Notificações" checked hint="Avisos por e-mail"></tg-switch>',
  '<tg-switch label="Desabilitado" disabled></tg-switch>',
  '<tg-switch label="Desabilitado ligado" disabled checked></tg-switch>',
  '<tg-switch label="Selecionar linha 1" label-hidden></tg-switch>',
];
const html = campos.map((c) => `<div style="margin-bottom:16px;max-width:320px">${c}</div>`).join('');

describe('HIST-35 axe do <tg-switch>', () => {
  porTemaEModo('zero violações, com rótulo e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-switch')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
