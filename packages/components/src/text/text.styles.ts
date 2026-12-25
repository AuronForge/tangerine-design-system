import { css } from 'lit';

// Eixos independentes de tamanho, peso, fonte e tom, só com tokens existentes (DA-43a). A altura de linha é fixa.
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
  :host([size='xs']) .text {
    font-size: var(--tg-font-size-xs);
  }
  :host([size='sm']) .text {
    font-size: var(--tg-font-size-sm);
  }
  :host([size='lg']) .text {
    font-size: var(--tg-font-size-lg);
  }
  :host([weight='medium']) .text {
    font-weight: var(--tg-font-weight-medium);
  }
  :host([weight='semibold']) .text {
    font-weight: var(--tg-font-weight-semibold);
  }
  :host([weight='bold']) .text {
    font-weight: var(--tg-font-weight-bold);
  }
  :host([font='mono']) .text {
    font-family: var(--tg-font-family-mono);
  }
`;
