import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/progress.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-40 (CT-40.12): axe sem violações em cada tema e modo, nos três tamanhos, indeterminado e determinado, com o valor em texto ao lado.
const html = ['sm', 'md', 'lg']
  .flatMap((s) => [`<tg-progress size="${s}" label="Carregando"></tg-progress>`, `<tg-progress size="${s}" label="Enviando arquivo" value="40"></tg-progress> <span>40%</span>`])
  .map((p) => `<div style="margin-bottom:12px">${p}</div>`)
  .join('');

describe('HIST-40 axe do <tg-progress>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-progress')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
