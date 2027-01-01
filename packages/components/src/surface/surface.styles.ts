import { css } from 'lit';

// O próprio host é o cartão (DA-52): o CSS do produto em `tg-surface` vence o `:host`, e o `slot` sai do layout.
// A borda de 1 px é sempre desenhada: no tema claro o `surface-raised` é #fff, igual à página, e é a borda que separa o cartão.
export const estilos = css`
  :host {
    display: block;
    box-sizing: border-box;
    border: 1px solid var(--tg-color-border-divider);
    border-radius: var(--tg-surface-radius, var(--tg-radius-md, 8px));
  }
  :host([hidden]) {
    display: none;
  }
  :host([surface='raised']) {
    background-color: var(--tg-color-surface-raised);
  }
  :host([surface='subtle']) {
    background-color: var(--tg-color-surface-subtle);
  }
  :host([elevation='low']) {
    box-shadow: var(--tg-shadow-sm);
  }
  :host([elevation='high']) {
    box-shadow: var(--tg-shadow-md);
  }
  :host([padding='none']) {
    padding: 0;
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
  slot {
    display: contents;
  }
`;
