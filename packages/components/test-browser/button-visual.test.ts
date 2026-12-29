/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import fontsCss from '@auronforge/tangerine-tokens/fonts.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/button.js';
import { userEvent } from 'vitest/browser';

// HIST-23, CT-23.03/07/09/10 (CA3): regressão visual do Button por tema e modo, em Chromium e na imagem fixa do CI.
// As referências ficam em test-browser/__screenshots__/ e são geradas pelo workflow manual "atualizar-referencias-visuais",
// nunca localmente (fonte e renderização mudam por máquina). A QA aprova as referências no PR, com o SHA e a lista de arquivos.
// Só roda com TG_VISUAL=1 (jobs do CI no Chromium); localmente fica de fora.
// O tema B troca também a fonte (Georgia, por desenho da fixture, para provar a sobrescrita de tipografia). A Georgia pode não
// existir no runner do CI: a referência do tema B registra a serifa de fallback que o CI renderiza, não necessariamente a Georgia.
const TEMAS = { a: '', b: temaB } as const;
const MODOS = ['light', 'dark'] as const;
const CORES = ['primary', 'secondary', 'tertiary'] as const;
const VARIANTES = ['filled', 'outlined', 'text'] as const;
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

const ligado = import.meta.env['TG_VISUAL'] === '1';

describe.skipIf(!ligado)('CT-23.03 regressão visual do Button', () => {
  for (const [tema, css] of Object.entries(TEMAS)) {
    for (const modo of MODOS) {
      it(`tema ${tema.toUpperCase()}, modo ${modo === 'light' ? 'claro' : 'escuro'}: cores, variantes, tamanhos e desabilitado`, async () => {
        injetar(fontsCss);
        injetar(tokensCss);
        if (css) injetar(css);
        document.documentElement.setAttribute('data-tg-mode', modo);
        document.body.style.background = 'var(--tg-color-surface)';
        const quadro = document.createElement('main');
        quadro.style.cssText = 'display:grid;gap:16px;padding:24px;width:440px;background:var(--tg-color-surface)';
        quadro.innerHTML = CORES.flatMap((c) =>
          VARIANTES.map(
            (v) =>
              `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${TAMANHOS.map((t) => `<tg-button color="${c}" variant="${v}" size="${t}" label="Salvar"></tg-button>`).join('')}<tg-button color="${c}" variant="${v}" label="Salvar" disabled></tg-button></div>`,
          ),
        ).join('');
        document.body.append(quadro);
        criados.push(quadro);
        await Promise.all([...quadro.querySelectorAll('tg-button')].map((b) => (b as HTMLElement & { updateComplete: Promise<boolean> }).updateComplete));
        // A Geist precisa estar carregada de verdade: `document.fonts.check` devolve true quando a família não existe, então
        // confere a face carregada. Sem ela as referências sairiam em fonte de fallback e não mostrariam o componente real.
        await document.fonts.load('500 16px Geist');
        await document.fonts.ready;
        expect([...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded'), 'a fonte Geist não carregou').toBe(true);
        await userEvent.unhover(document.body); // o ponteiro é da página: leva-o ao canto (0, 0), fora do quadro
        await expect(quadro).toMatchScreenshot(`button-tema-${tema}-${modo}`);
      });
    }
  }
});
