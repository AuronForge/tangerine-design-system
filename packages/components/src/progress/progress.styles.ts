import { css } from 'lit';

// Anel sem fundo (PD, HIST-40): sm 16 px (traço 2 px), md 24 px (traço 3 px) e lg 32 px (traço 4 px). O traço e o raio vêm do SVG (viewBox do tamanho).
// Movimento só dentro de `prefers-reduced-motion: no-preference` (P6): fora dele não há animação nem transição, e o indeterminado é um arco parado.
export const estilos = css`
  :host {
    display: inline-flex;
    flex: none;
    vertical-align: middle;
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  :host([size='sm']) {
    inline-size: 1rem;
    block-size: 1rem;
  }
  :host([size='lg']) {
    inline-size: 2rem;
    block-size: 2rem;
  }
  :host([hidden]) {
    display: none;
  }
  /* O arco começa no topo e anda em sentido horário, também em páginas da direita para a esquerda. */
  svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    transform: rotate(-90deg);
  }
  circle {
    fill: none;
  }
  /* Trilho decorativo em border-divider (decisão da PD, 29/12): o indicador fica com 3:1 ou mais contra ele, o que border-field não dava (1,45:1). */
  .trilho {
    stroke: var(--tg-color-border-divider);
  }
  .indicador {
    stroke: var(--tg-color-action-primary);
  }
  @media (prefers-reduced-motion: no-preference) {
    .determinado .indicador {
      transition: stroke-dasharray 200ms ease-out;
    }
    .indeterminado {
      animation: girar 1s linear infinite;
    }
  }
  @keyframes girar {
    to {
      transform: rotate(270deg);
    }
  }
  /* Cores do sistema: o indicador se distingue do trilho pela cor e pela espessura. */
  @media (forced-colors: active) {
    .trilho {
      stroke: CanvasText;
      stroke-width: 1px;
    }
    .indicador {
      stroke: Highlight;
    }
  }
`;
