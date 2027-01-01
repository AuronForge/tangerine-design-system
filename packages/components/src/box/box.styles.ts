import { css } from 'lit';

// O próprio host é a caixa (DA-52): o CSS do produto em `tg-box` vence o `:host`, e o `slot` sai do layout.
export const estilos = css`
  :host {
    display: block;
    box-sizing: border-box;
  }
  :host([hidden]) {
    display: none;
  }
  :host([padding='xs']) {
    padding: var(--tg-space-xs, 0.25rem);
  }
  :host([padding='sm']) {
    padding: var(--tg-space-sm, 0.5rem);
  }
  :host([padding='md']) {
    padding: var(--tg-space-md, 1rem);
  }
  :host([padding='lg']) {
    padding: var(--tg-space-lg, 1.5rem);
  }
  :host([padding='xl']) {
    padding: var(--tg-space-xl, 2rem);
  }
  :host([surface='default']) {
    background-color: var(--tg-color-surface);
  }
  :host([surface='subtle']) {
    background-color: var(--tg-color-surface-subtle);
  }
  slot {
    display: contents;
  }
`;
