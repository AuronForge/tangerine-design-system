import { css } from 'lit';

// Só a estrutura (HIST-17). Cores das variantes, estados e foco entram na HIST-19, a partir dos semânticos --tg-color-*.
export const estilos = css`
  :host {
    display: inline-block;
    --_altura: var(--tg-size-control-md, 40px);
    --_padding: var(--tg-space-4, 16px);
    --_fonte: var(--tg-font-size-md, 16px);
  }
  :host([size='sm']) {
    --_altura: var(--tg-size-control-sm, 32px);
    --_padding: var(--tg-space-3, 12px);
    --_fonte: var(--tg-font-size-sm, 14px);
  }
  :host([size='lg']) {
    --_altura: var(--tg-size-control-lg, 48px);
    --_padding: var(--tg-space-6, 24px);
    --_fonte: var(--tg-font-size-lg, 18px);
  }
  :host([hidden]) {
    display: none;
  }
  button {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--tg-space-2, 8px);
    min-block-size: var(--_altura);
    padding-inline: var(--_padding);
    border: var(--tg-border-width-thin, 1px) solid transparent;
    border-radius: var(--tg-button-radius, var(--tg-radius-md, 8px));
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
    font-size: var(--_fonte);
    font-weight: var(--tg-button-font-weight, var(--tg-font-weight-medium, 500));
    line-height: var(--tg-font-line-height-control, 1.25);
    cursor: pointer;
  }
  /* Escondido só visualmente: continua na árvore de acessibilidade (display:none tiraria a descrição). */
  .sr-only {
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
  button:disabled {
    cursor: not-allowed;
  }
`;
