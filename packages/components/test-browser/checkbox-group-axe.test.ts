import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/checkbox-group.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-55 (CT-55.17): axe sem violações em cada tema e modo: repouso, marcado, misto, erro e desabilitado.
const caixas = '<tg-checkbox value="a" label="Esporte" checked></tg-checkbox><tg-checkbox value="b" label="Música"></tg-checkbox>';
const html = `<tg-checkbox-group label="Interesses" select-all hint="Escolha quantas quiser">${caixas}</tg-checkbox-group>
  <tg-checkbox-group label="Com erro" required invalid error-message="Selecione ao menos uma opção"><tg-checkbox value="a" label="Cinema"></tg-checkbox></tg-checkbox-group>
  <tg-checkbox-group label="Desabilitado" disabled>${caixas}</tg-checkbox-group>`;

describe('HIST-55 axe do <tg-checkbox-group>', () => {
  porTemaEModo('zero violações', { html, estilo: 'display:grid;gap:16px;padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-checkbox-group, tg-checkbox')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
