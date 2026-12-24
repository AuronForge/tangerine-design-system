/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/icon.js';
import { ICONES_INTERNOS } from '../src/icon/icones-internos.js';

// HIST-28: axe sem violações no ícone decorativo e no ícone com label, em cada tema (A e B) x modo (claro e escuro).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const TAMANHOS = ['sm', 'md', 'lg'] as const;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
  document.body.style.background = '';
});

function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}

describe('HIST-28 axe do <tg-icon> por tema, modo e tamanho', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: zero violações, decorativo e com label`, async () => {
        injetar(tokensCss);
        if (css) injetar(css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const pagina = document.createElement('main');
        pagina.style.color = 'var(--tg-color-text-primary)';
        pagina.innerHTML = TAMANHOS.flatMap((t) =>
          ICONES_INTERNOS.map(({ name }) => `<p>Texto <tg-icon name="${name}" size="${t}"></tg-icon> <tg-icon name="${name}" size="${t}" label="Ícone ${name}"></tg-icon></p>`),
        ).join('');
        document.body.append(pagina);
        criados.push(pagina);
        await Promise.all([...pagina.querySelectorAll('tg-icon')].map((i) => i.updateComplete));
        const resultado = await axe.run(pagina, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
        expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
        // Garante que o axe avaliou o nome dos ícones com label (svg-img-alt), e não ficou sem nada para conferir.
        const nomes = resultado.passes.find((p) => p.id === 'svg-img-alt');
        expect(nomes?.nodes.length).toBe(TAMANHOS.length * ICONES_INTERNOS.length);
      });
    }
  }
});
