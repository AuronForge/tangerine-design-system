import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/heading.js';
import '../src/text.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-29: axe sem violações no Heading e no Text, em cada tema e modo. Cobre `heading-order` (níveis sem salto) e o
// contraste do texto primário e secundário (4,5:1), em todos os tamanhos.
const TAMANHOS = ['xs', 'sm', 'md', 'lg'] as const;
const html = `
  <tg-heading level="1">Título da página</tg-heading>
  <tg-heading level="2" size="sm" tone="secondary">Seção com aparência pequena</tg-heading>
  ${[3, 4, 5, 6].map((n) => `<tg-heading level="${n}" size="5xl">Nível ${n} grande</tg-heading>`).join('')}
  ${TAMANHOS.flatMap((t) => [`<tg-text size="${t}">Texto ${t}</tg-text>`, `<tg-text size="${t}" weight="bold" font="mono" tone="secondary">Texto ${t} mono secundário</tg-text>`]).join('')}
  <p>Parágrafo com <tg-text as="span" tone="secondary">texto em linha</tg-text>.</p>
`;

describe('HIST-29 axe de <tg-heading> e <tg-text>', () => {
  porTemaEModo('zero violações, com heading-order e contraste', { html }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-heading, tg-text')].map((e) => (e as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
    });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    // Garante que o axe avaliou o contraste dos textos (e não deixou tudo como "incompleto").
    expect(resultado.passes.find((p) => p.id === 'color-contrast')?.nodes.length ?? 0).toBeGreaterThan(0);
  });
});
