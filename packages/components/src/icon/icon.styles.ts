import { css } from 'lit';

// Caixa quadrada no tamanho do `size`, com 2 px de respiro (grade da HIST-28). O host mantém a caixa mesmo sem desenho,
// para o layout não pular quando o registro chega tarde. Tamanhos em rem (A11y): 16, 24 e 32 px com a base de 16 px.
export const estilos = css`
  :host {
    --_tamanho: var(--tg-icon-size-md, 1.5rem);
    display: inline-block;
    box-sizing: border-box;
    flex-shrink: 0;
    inline-size: var(--_tamanho);
    block-size: var(--_tamanho);
    vertical-align: middle;
  }
  :host([size='sm']) {
    --_tamanho: var(--tg-icon-size-sm, 1rem);
  }
  :host([size='lg']) {
    --_tamanho: var(--tg-icon-size-lg, 2rem);
  }
  :host([hidden]) {
    display: none;
  }
  svg {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    padding: 0.125rem;
    fill: currentColor;
  }
`;
