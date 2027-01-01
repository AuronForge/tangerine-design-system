import { css } from 'lit';

// O próprio host é a grade (DA-52). `--_columns` é interna: o `tg-grid-item` a lê para limitar o `span`, e cada grade a redefine,
// para uma grade dentro de outra não herdar a de fora. O 639.98px é o `breakpoint.sm` (DA-52e), conferido por teste.
export const estilos = css`
  :host {
    --_columns: 12;
    display: grid;
    box-sizing: border-box;
    grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
    gap: var(--tg-space-md, 1rem);
  }
  :host([hidden]) {
    display: none;
  }
  :host([columns='1']) {
    --_columns: 1;
  }
  :host([columns='2']) {
    --_columns: 2;
  }
  :host([columns='3']) {
    --_columns: 3;
  }
  :host([columns='4']) {
    --_columns: 4;
  }
  :host([columns='5']) {
    --_columns: 5;
  }
  :host([columns='6']) {
    --_columns: 6;
  }
  :host([columns='7']) {
    --_columns: 7;
  }
  :host([columns='8']) {
    --_columns: 8;
  }
  :host([columns='9']) {
    --_columns: 9;
  }
  :host([columns='10']) {
    --_columns: 10;
  }
  :host([columns='11']) {
    --_columns: 11;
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
  @media (max-width: 639.98px) {
    :host([gap='xl']) {
      gap: var(--tg-space-sm, 0.5rem);
    }
  }
  slot {
    display: contents;
  }
`;
