import { css } from 'lit';

// Cores só dos semânticos (`--tg-color-*`), resolvidas aqui dentro (contrato da E04): não há token por variante nem por estado.
// Tokens de componente: só `--tg-button-radius` e `--tg-button-font-weight`. Movimento embutido (DA-37), sem variável exposta.
export const estilos = css`
  :host {
    display: inline-block;
    /* Tamanhos em rem (A11y): 32, 40 e 48 px com a base de 16 px. */
    --_altura: 2.5rem;
    --_padding: 1rem;
    --_fonte: var(--tg-font-size-md, 1rem);
    /* primary (padrão) */
    --_bg: var(--tg-color-action-primary);
    --_fg: var(--tg-color-text-on-action);
    --_borda: transparent;
    --_bg-hover: var(--tg-color-action-primary-hover);
    --_fg-hover: var(--tg-color-text-on-action);
    --_bg-pressed: var(--tg-color-action-primary-pressed);
    --_fg-pressed: var(--tg-color-text-on-action);
  }
  :host([variant='secondary']) {
    --_bg: var(--tg-color-surface);
    --_fg: var(--tg-color-action-secondary-text);
    --_borda: var(--tg-color-action-secondary-border);
    --_bg-hover: var(--tg-color-action-secondary-background-hover);
    --_fg-hover: var(--tg-color-action-secondary-text);
    --_bg-pressed: var(--tg-color-action-secondary-background-pressed);
    --_fg-pressed: var(--tg-color-action-secondary-text-pressed);
  }
  /* tertiary reaproveita os semânticos do secondary, sem borda e com fundo transparente (Arquiteto, 22/12). */
  :host([variant='tertiary']) {
    --_bg: transparent;
    --_fg: var(--tg-color-action-secondary-text);
    --_borda: transparent;
    --_bg-hover: var(--tg-color-action-secondary-background-hover);
    --_fg-hover: var(--tg-color-action-secondary-text);
    --_bg-pressed: var(--tg-color-action-secondary-background-pressed);
    --_fg-pressed: var(--tg-color-action-secondary-text-pressed);
  }
  :host([size='sm']) {
    --_altura: 2rem;
    --_padding: 0.75rem;
    --_fonte: var(--tg-font-size-sm, 0.875rem);
  }
  :host([size='lg']) {
    --_altura: 3rem;
    --_padding: 1.5rem;
    --_fonte: var(--tg-font-size-lg, 1.125rem);
  }
  :host([hidden]) {
    display: none;
  }
  button {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-block-size: var(--_altura);
    padding-inline: var(--_padding);
    border: 1px solid var(--_borda);
    border-radius: var(--tg-button-radius, var(--tg-radius-md));
    background-color: var(--_bg);
    color: var(--_fg);
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
    font-size: var(--_fonte);
    font-weight: var(--tg-button-font-weight, var(--tg-font-weight-medium));
    line-height: var(--tg-font-line-height-control, 1.25);
    cursor: pointer;
    transition:
      background-color 100ms,
      color 100ms,
      border-color 100ms;
  }
  :host(:not(:disabled)) button:hover {
    background-color: var(--_bg-hover);
    color: var(--_fg-hover);
  }
  :host(:not(:disabled)) button:active {
    background-color: var(--_bg-pressed);
    color: var(--_fg-pressed);
  }
  button:focus-visible {
    outline: 2px solid var(--tg-color-focus-ring);
    outline-offset: 2px;
  }
  /* :host(:disabled) cobre o atributo e o disabled herdado de <fieldset disabled>. */
  :host(:disabled) button {
    background-color: var(--tg-color-action-disabled-background);
    color: var(--tg-color-action-disabled-text);
    border-color: transparent;
    cursor: not-allowed;
  }
  :host([variant='secondary']:disabled) button {
    border: 1px dashed var(--tg-color-action-disabled-text);
  }
  :host([variant='tertiary']:disabled) button {
    background-color: transparent;
  }
  @media (prefers-reduced-motion: reduce) {
    button {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    button {
      border-color: ButtonText;
    }
    :host(:disabled) button,
    :host([variant='secondary']:disabled) button {
      border-color: GrayText;
    }
  }
`;
