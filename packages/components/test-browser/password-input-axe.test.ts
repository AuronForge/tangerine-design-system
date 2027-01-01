import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/password-input.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-53: axe sem violações em cada tema e modo (normal, revelado, com erro, desabilitado).
const html = [
  '<tg-password-input label="Senha" name="a" hint="Mínimo de 8 caracteres"></tg-password-input>',
  '<tg-password-input label="Senha" name="b" revealed value="segredo123"></tg-password-input>',
  '<tg-password-input label="Senha" name="c" required invalid error-message="A senha é obrigatória"></tg-password-input>',
  '<tg-password-input label="Senha" name="d" disabled></tg-password-input>',
].join('');

describe('HIST-53 axe do <tg-password-input>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px;display:grid;gap:12px;width:320px;color:var(--tg-color-text-primary)' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-password-input')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
