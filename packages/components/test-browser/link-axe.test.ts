import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/link.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-30: axe sem violações no link comum, em nova aba e dentro de texto, em cada tema e modo. O nome acessível do link
// em nova aba inclui o aviso oculto (link-name, e a regra de "link-in-text-block" para o link dentro do parágrafo).
const html = `
  <p>Texto corrido com <tg-link href="/licencas">um link comum</tg-link> e com <tg-link href="https://exemplo.com" target="_blank">um link externo</tg-link>, seguido de mais texto.</p>
  <tg-link href="#topo">Link sozinho</tg-link>
`;

describe('HIST-30 axe do <tg-link>', () => {
  porTemaEModo('zero violações, com contraste e nome acessível', { html }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-link')].map((l) => (l as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(resultado.passes.find((p) => p.id === 'link-name')?.nodes.length ?? 0).toBeGreaterThan(0);
  });
});
