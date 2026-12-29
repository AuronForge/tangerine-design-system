import { css } from 'lit';

// Cor de link nos dois modos (--tg-color-link). O visitado usa a mesma cor e mantém o sublinhado (critério 5). Sublinhado por padrão (critério 8).
export const estilos = css`
  :host {
    display: inline;
  }
  :host([hidden]) {
    display: none;
  }
  a {
    color: var(--tg-color-link);
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 0.15em;
    border-radius: var(--tg-radius-sm, 2px);
  }
  a:visited {
    color: var(--tg-color-link);
  }
  a:hover {
    color: var(--tg-color-link-hover);
  }
  a:focus-visible {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  tg-icon {
    margin-inline-start: 0.25em;
    vertical-align: -0.2em;
  }
  /* Texto só para leitor de tela: fica dentro do <a> e entra no nome acessível. */
  .so-leitor {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
  @media (forced-colors: active) {
    a,
    a:visited,
    a:hover {
      color: LinkText;
    }
  }
`;
