import { css } from 'lit';

// O próprio host é a caixa flex (DA-52): o CSS do produto em `tg-stack` vence o `:host`, e o `slot` sai do layout.
export const estilos = css`
  :host {
    display: flex;
    box-sizing: border-box;
    flex-direction: column;
    gap: var(--tg-space-md, 1rem);
    align-items: stretch;
    justify-content: flex-start;
  }
  :host([hidden]) {
    display: none;
  }
  :host([direction='row']) {
    flex-direction: row;
  }
  :host([direction='row'][wrap]) {
    flex-wrap: wrap;
  }
  :host([gap='none']) {
    gap: 0;
  }
  :host([gap='xs']) {
    gap: var(--tg-space-xs, 0.25rem);
  }
  :host([gap='sm']) {
    gap: var(--tg-space-sm, 0.5rem);
  }
  :host([gap='lg']) {
    gap: var(--tg-space-lg, 1.5rem);
  }
  :host([gap='xl']) {
    gap: var(--tg-space-xl, 2rem);
  }
  :host([align='start']) {
    align-items: flex-start;
  }
  :host([align='center']) {
    align-items: center;
  }
  :host([align='end']) {
    align-items: flex-end;
  }
  :host([justify='center']) {
    justify-content: center;
  }
  :host([justify='end']) {
    justify-content: flex-end;
  }
  :host([justify='between']) {
    justify-content: space-between;
  }
  slot {
    display: contents;
  }
`;
