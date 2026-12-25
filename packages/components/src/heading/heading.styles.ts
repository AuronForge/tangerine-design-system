import { css } from 'lit';

// Só tipografia e cor: sem margem (espaçamento é do layout, E09) e sem cor fixa. O tamanho vem da classe `t-<size>`,
// independente do nível (DA-43). A família, a altura de linha e o peso são os tokens existentes.
export const estilos = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .heading {
    margin: 0;
    color: var(--tg-color-text-primary);
    font-family: var(--tg-font-family-text);
    font-weight: var(--tg-font-weight-semibold);
    line-height: var(--tg-font-line-height-heading);
    overflow-wrap: anywhere;
  }
  :host([tone='secondary']) .heading {
    color: var(--tg-color-text-secondary);
  }
  .t-xs {
    font-size: var(--tg-font-size-xs);
  }
  .t-sm {
    font-size: var(--tg-font-size-sm);
  }
  .t-md {
    font-size: var(--tg-font-size-md);
  }
  .t-lg {
    font-size: var(--tg-font-size-lg);
  }
  .t-xl {
    font-size: var(--tg-font-size-xl);
  }
  .t-2xl {
    font-size: var(--tg-font-size-2xl);
  }
  .t-3xl {
    font-size: var(--tg-font-size-3xl);
  }
  .t-4xl {
    font-size: var(--tg-font-size-4xl);
  }
  .t-5xl {
    font-size: var(--tg-font-size-5xl);
  }
`;
