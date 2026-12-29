import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/radio-group.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-34 (CT-34.13): axe sem violações em cada tema e modo, nos estados do radio-group, incluindo o grupo em fieldset com legend.
const R = '<tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio><tg-radio value="c">Empresa</tg-radio>';
const campos = [
  `<tg-radio-group label="Plano">${R}</tg-radio-group>`,
  `<tg-radio-group label="Plano" value="b" hint="Você pode mudar depois">${R}</tg-radio-group>`,
  `<tg-radio-group label="Plano" required invalid error-message="Escolha um plano">${R}</tg-radio-group>`,
  `<tg-radio-group label="Plano" orientation="horizontal" value="a">${R}</tg-radio-group>`,
  `<tg-radio-group label="Plano" disabled value="a">${R}</tg-radio-group>`,
  '<tg-radio-group label="Plano" value="a"><tg-radio value="a">Básico</tg-radio><tg-radio value="b" disabled>Pro</tg-radio></tg-radio-group>',
];
const html = campos.map((c) => `<div style="margin-bottom:16px;max-width:320px">${c}</div>`).join('');

describe('HIST-34 axe do <tg-radio-group>', () => {
  porTemaEModo('zero violações, com rótulo e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-radio-group, tg-radio')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
