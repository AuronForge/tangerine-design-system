/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import '../src/skeleton.js';
import type { TgSkeleton } from '../src/skeleton.js';

// HIST-41 (CT-41.08): a forma usa --tg-color-surface-placeholder e se separa da superfície nos temas A e B, claro e escuro.
// É decorativa, então não há exigência de 3:1: o teste só garante que a cor nunca iguala a da superfície.
const canais = (cor: string) => cor.match(/[\d.]+/g)!.slice(0, 3).map(Number);
const distancia = (a: string, b: string) => Math.hypot(...canais(a).map((c, i) => c - canais(b)[i]!));
const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});

for (const [tema, css] of Object.entries({ A: '', B: temaB })) {
  for (const [modo, esperada] of [['light', 'rgb(230, 232, 235)'], ['dark', 'rgb(42, 48, 54)']] as const) {
    describe(`HIST-41 cores: tema ${tema}, modo ${modo === 'light' ? 'claro' : 'escuro'}`, () => {
      it('a forma usa o token do contrato e difere da superfície', async () => {
        const estilo = document.createElement('style');
        estilo.textContent = `${tokensCss}${css} #fundo { background-color: var(--tg-color-surface); }`;
        document.head.append(estilo);
        document.documentElement.setAttribute('data-tg-mode', modo);
        const fundo = document.createElement('div');
        fundo.id = 'fundo';
        fundo.innerHTML = '<tg-skeleton></tg-skeleton>';
        document.body.append(fundo);
        criados.push(estilo, fundo);
        const el = fundo.firstElementChild as TgSkeleton;
        await el.updateComplete;
        const cor = getComputedStyle(el.shadowRoot!.querySelector('[part=base]')!).backgroundColor;
        expect(cor).toBe(esperada);
        const superficie = getComputedStyle(fundo).backgroundColor;
        expect(cor).not.toBe(superficie);
        // O pico do brilho fica ao menos tão longe da superfície quanto a cor da forma: ela não some em nenhum quadro.
        const picos = getComputedStyle(el.shadowRoot!.querySelector('[part=base]')!).backgroundImage.match(/rgb\([^)]+\)/g) ?? [];
        expect(picos).toHaveLength(1);
        expect(distancia(picos[0]!, superficie)).toBeGreaterThanOrEqual(distancia(cor, superficie));
      });
    });
  }
}
