import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/skeleton.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-41: axe sem violações em cada tema e modo, nas três formas, dentro de um contêiner com aria-busy (como a documentação manda).
const html = `<section aria-label="Pedidos" aria-busy="true"><p>Carregando pedidos</p>
  <tg-skeleton lines="3"></tg-skeleton>
  <tg-skeleton variant="rect" style="height:80px"></tg-skeleton>
  <tg-skeleton variant="circle" style="width:48px"></tg-skeleton></section>`;

describe('HIST-41 axe do <tg-skeleton>', () => {
  porTemaEModo('zero violações', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-skeleton')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
});
