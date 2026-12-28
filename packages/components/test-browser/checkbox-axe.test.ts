import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/checkbox.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-33 (CT-33.15): axe sem violações em cada tema e modo, nos estados do checkbox, incluindo o grupo em fieldset com legend.
const campos = [
  '<tg-checkbox label="Aceito os termos"></tg-checkbox>',
  '<tg-checkbox label="Receber novidades" checked hint="No máximo uma por semana"></tg-checkbox>',
  '<tg-checkbox label="Aceito os termos" required invalid error-message="Aceite os termos para continuar"></tg-checkbox>',
  '<tg-checkbox label="Desabilitado" disabled></tg-checkbox>',
  '<tg-checkbox label="Desabilitado marcado" disabled checked></tg-checkbox>',
  '<tg-checkbox label="Selecionar linha 1" label-hidden></tg-checkbox>',
  '<fieldset><legend>Sabores</legend><tg-checkbox label="Todos" indeterminate></tg-checkbox><tg-checkbox label="Chocolate" checked></tg-checkbox><tg-checkbox label="Baunilha"></tg-checkbox></fieldset>',
];
const html = campos.map((c) => `<div style="margin-bottom:16px;max-width:320px">${c}</div>`).join('');

describe('HIST-33 axe do <tg-checkbox>', () => {
  porTemaEModo('zero violações, com rótulo e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-checkbox')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
