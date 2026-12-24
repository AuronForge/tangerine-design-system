import { css } from 'lit';

// Cada variante usa só tokens existentes de tamanho, altura de linha e peso (DA-43). A cor vem do `tone`.
export const estilos = css`
  :host {
    display: block;
  }
  :host([as='span']) {
    display: inline;
  }
  :host([hidden]) {
    display: none;
  }
  .text {
    margin: 0;
    color: var(--tg-color-text-primary);
    font-family: var(--tg-font-family-text);
    font-size: var(--tg-font-size-md);
    font-weight: var(--tg-font-weight-regular);
    line-height: var(--tg-font-line-height-body);
    overflow-wrap: anywhere;
  }
  :host([tone='secondary']) .text {
    color: var(--tg-color-text-secondary);
  }
  :host([variant='body-sm']) .text {
    font-size: var(--tg-font-size-sm);
  }
  :host([variant='caption']) .text {
    font-size: var(--tg-font-size-xs);
  }
  :host([variant='label']) .text {
    font-size: var(--tg-font-size-sm);
    font-weight: var(--tg-font-weight-medium);
  }
`;
