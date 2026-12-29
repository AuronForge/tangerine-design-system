import axe from 'axe-core';
import { describe, expect } from 'vitest';
import { ICONES_INTERNOS } from '../src/icon/icones-internos.js';
import { TAMANHOS, porTemaEModo } from './icon-quadro.js';

// HIST-28: axe sem violações no ícone decorativo e no ícone com label, em cada tema, modo e tamanho.
const html = TAMANHOS.flatMap((t) =>
  ICONES_INTERNOS.map(({ name }) => `<p>Texto <tg-icon name="${name}" size="${t}"></tg-icon> <tg-icon name="${name}" size="${t}" label="Ícone ${name}"></tg-icon></p>`),
).join('');

describe('HIST-28 axe do <tg-icon>', () => {
  porTemaEModo('zero violações, decorativo e com label', { html }, async (quadro) => {
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    // Garante que o axe avaliou o nome dos ícones com label (svg-img-alt), e não ficou sem nada para conferir.
    const nomes = resultado.passes.find((p) => p.id === 'svg-img-alt');
    expect(nomes?.nodes.length).toBe(TAMANHOS.length * ICONES_INTERNOS.length);
  });
});
