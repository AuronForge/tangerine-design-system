import axe from 'axe-core';
import { describe, expect } from 'vitest';
import '../src/text-input.js';
import { porTemaEModo } from './icon-quadro.js';

// HIST-32 (CT-32.18): axe sem violações em cada tema e modo, nos estados do campo (vazio, preenchido, obrigatório, com dica, com erro,
// desabilitado, somente leitura e com rótulo oculto), incluindo `label` e contraste.
const campos = [
  '<tg-text-input label="Nome"></tg-text-input>',
  '<tg-text-input label="Nome completo" value="Ana Souza" placeholder="Como no documento" name="nome" autocomplete="name"></tg-text-input>',
  '<tg-text-input label="E-mail" type="email" required hint="Usamos só para o recibo" autocomplete="email"></tg-text-input>',
  '<tg-text-input label="Código" invalid error-message="Use 6 letras" value="ab" accessible-description="Letras maiúsculas"></tg-text-input>',
  '<tg-text-input label="Desabilitado" value="não editável" disabled></tg-text-input>',
  '<tg-text-input label="Somente leitura" value="valor fixo" readonly></tg-text-input>',
  '<tg-text-input label="Buscar" label-hidden type="search" placeholder="Buscar pedidos"></tg-text-input>',
  '<tg-text-input label="Senha" type="password" required autocomplete="current-password"></tg-text-input>',
];
const html = campos.map((c) => `<div style="margin-bottom:16px;max-width:320px">${c}</div>`).join('');

describe('HIST-32 axe do <tg-text-input>', () => {
  porTemaEModo('zero violações, com rótulo e contraste', { html, estilo: 'padding:16px' }, async (quadro) => {
    await Promise.all([...quadro.querySelectorAll('tg-text-input')].map((c) => (c as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
    const resultado = await axe.run(quadro, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    expect(resultado.passes.find((p) => p.id === 'label')?.nodes.length ?? 0).toBeGreaterThan(0);
  });
});
