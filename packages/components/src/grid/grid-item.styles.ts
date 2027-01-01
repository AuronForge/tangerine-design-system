import { css } from 'lit';

// O `min()` limita o `span` às colunas da grade sem JavaScript. `--_span` é redefinida em cada item, para não ser herdada.
export const estilos = css`
  :host {
    --_span: 1;
    display: block;
    box-sizing: border-box;
    min-width: 0;
    grid-column: span min(var(--_span), var(--_columns, 12));
  }
  :host([hidden]) {
    display: none;
  }
  :host([span='2']) {
    --_span: 2;
  }
  :host([span='3']) {
    --_span: 3;
  }
  :host([span='4']) {
    --_span: 4;
  }
  :host([span='5']) {
    --_span: 5;
  }
  :host([span='6']) {
    --_span: 6;
  }
  :host([span='7']) {
    --_span: 7;
  }
  :host([span='8']) {
    --_span: 8;
  }
  :host([span='9']) {
    --_span: 9;
  }
  :host([span='10']) {
    --_span: 10;
  }
  :host([span='11']) {
    --_span: 11;
  }
  :host([span='12']) {
    --_span: 12;
  }
  slot {
    display: contents;
  }
`;
