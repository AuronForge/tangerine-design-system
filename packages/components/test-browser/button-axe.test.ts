/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/button.js';

// HIST-23, CT-23.02 (CA2): axe sem violações em cada tema (A e B) x modo (claro e escuro), cor, variante e tamanho.
// Matriz gerada, não escrita à mão. Contraste real depende do navegador: roda só no Chromium (decisão com a QA).
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const CORES = ['primary', 'secondary', 'tertiary'] as const;
const VARIANTES = ['filled', 'outlined', 'text'] as const;
const TAMANHOS = ['sm', 'md', 'lg'] as const;

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

function injetar(css: string): void {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  criados.push(estilo);
}

describe.skipIf(!/chrom/i.test(navigator.userAgent) || /firefox/i.test(navigator.userAgent))('CT-23.02 axe por tema, modo, cor, variante e tamanho (só Chromium)', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: zero violações`, async () => {
        injetar(tokensCss);
        if (css) injetar(css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const pagina = document.createElement('main');
        pagina.innerHTML = CORES.flatMap((c) => VARIANTES.flatMap((v) => TAMANHOS.flatMap((t) => [`<tg-button color="${c}" variant="${v}" size="${t}" label="Salvar"></tg-button>`, `<tg-button color="${c}" variant="${v}" size="${t}" label="Salvar" disabled></tg-button>`]))).join('');
        document.body.append(pagina);
        criados.push(pagina);
        await Promise.all([...pagina.children].map((b) => (b as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
        const resultado = await axe.run(pagina, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
        expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
        // Garante que o axe de fato avaliou o contraste (não ficou "incompleto" por falta de contexto).
        expect(resultado.passes.some((p) => p.id === 'color-contrast')).toBe(true);
      });
    }
  }
});
