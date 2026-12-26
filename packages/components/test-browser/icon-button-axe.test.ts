import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/icon-button.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-31: axe sem violações (incluindo `button-name`) em cada tema e modo, cor, variante, tamanho e estado.
const CORES = ['primary', 'secondary', 'tertiary'] as const;
const VARIANTES = ['filled', 'outlined', 'text'] as const;
const html = CORES.flatMap((c) =>
  VARIANTES.flatMap((v) =>
    ['sm', 'md', 'lg'].flatMap((t) => [
      `<tg-icon-button icon="xmark" label="Fechar" color="${c}" variant="${v}" size="${t}"></tg-icon-button>`,
      `<tg-icon-button icon="bars" label="Abrir menu" color="${c}" variant="${v}" size="${t}" disabled></tg-icon-button>`,
    ]),
  ),
).join(' ');

describe('HIST-31 axe do <tg-icon-button>', () => {
  porTemaEModo('zero violações, com nome e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-icon-button')].map((b) => (b as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(resultado.passes.find((p) => p.id === 'button-name')?.nodes.length ?? 0).toBeGreaterThan(0);
  });
});
