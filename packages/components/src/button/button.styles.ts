import { css } from 'lit';

// Cores só dos semânticos (`--tg-color-*`), resolvidas aqui dentro (contrato da E04). `color` escolhe o papel de cor (nove tokens de
// ação por cor) e `variant` escolhe como ele é aplicado (filled, outlined ou text): 3 x 3 combinações, sem token por estado.
// Tokens de componente: só `--tg-button-radius` e `--tg-button-font-weight`. Movimento embutido (DA-37), sem variável exposta.
export const estilos = css`
  :host {
    display: inline-block;
    /* Tamanhos em rem (A11y): 32, 40 e 48 px com a base de 16 px. */
    --_altura: 2.5rem;
    --_padding: 1rem;
    --_fonte: var(--tg-font-size-md, 1rem);
    /* cor primary (padrão): os nove papéis de ação da cor (HIST-36) */
    --_c: var(--tg-color-action-primary);
    --_c-hover: var(--tg-color-action-primary-hover);
    --_c-pressed: var(--tg-color-action-primary-pressed);
    --_c-on: var(--tg-color-text-on-action-primary);
    --_c-text: var(--tg-color-action-primary-text);
    --_c-text-pressed: var(--tg-color-action-primary-text-pressed);
    --_c-borda: var(--tg-color-action-primary-border);
    --_c-bg-hover: var(--tg-color-action-primary-background-hover);
    --_c-bg-pressed: var(--tg-color-action-primary-background-pressed);
    /* variant filled (padrão) */
    --_bg: var(--_c);
    --_fg: var(--_c-on);
    --_borda: transparent;
    --_bg-hover: var(--_c-hover);
    --_fg-hover: var(--_c-on);
    --_bg-pressed: var(--_c-pressed);
    --_fg-pressed: var(--_c-on);
  }
  :host([color='secondary']) {
    --_c: var(--tg-color-action-secondary);
    --_c-hover: var(--tg-color-action-secondary-hover);
    --_c-pressed: var(--tg-color-action-secondary-pressed);
    --_c-on: var(--tg-color-text-on-action-secondary);
    --_c-text: var(--tg-color-action-secondary-text);
    --_c-text-pressed: var(--tg-color-action-secondary-text-pressed);
    --_c-borda: var(--tg-color-action-secondary-border);
    --_c-bg-hover: var(--tg-color-action-secondary-background-hover);
    --_c-bg-pressed: var(--tg-color-action-secondary-background-pressed);
  }
  :host([color='tertiary']) {
    --_c: var(--tg-color-action-tertiary);
    --_c-hover: var(--tg-color-action-tertiary-hover);
    --_c-pressed: var(--tg-color-action-tertiary-pressed);
    --_c-on: var(--tg-color-text-on-action-tertiary);
    --_c-text: var(--tg-color-action-tertiary-text);
    --_c-text-pressed: var(--tg-color-action-tertiary-text-pressed);
    --_c-borda: var(--tg-color-action-tertiary-border);
    --_c-bg-hover: var(--tg-color-action-tertiary-background-hover);
    --_c-bg-pressed: var(--tg-color-action-tertiary-background-pressed);
  }
  /* outlined: fundo da superfície e contorno na cor; hover e pressionado com fundo leve da cor. */
  :host([variant='outlined']) {
    --_bg: var(--tg-color-surface);
    --_fg: var(--_c-text);
    --_borda: var(--_c-borda);
    --_bg-hover: var(--_c-bg-hover);
    --_fg-hover: var(--_c-text);
    --_bg-pressed: var(--_c-bg-pressed);
    --_fg-pressed: var(--_c-text-pressed);
  }
  /* text: igual ao outlined, sem contorno e com fundo transparente. */
  :host([variant='text']) {
    --_bg: transparent;
    --_fg: var(--_c-text);
    --_borda: transparent;
    --_bg-hover: var(--_c-bg-hover);
    --_fg-hover: var(--_c-text);
    --_bg-pressed: var(--_c-bg-pressed);
    --_fg-pressed: var(--_c-text-pressed);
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
    /* O recuo separa o anel do preenchimento colorido (Acessibilidade, HIST-36); largura e recuo vêm de token. */
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  /* :host(:disabled) cobre o atributo e o disabled herdado de <fieldset disabled>. */
  :host(:disabled) button {
    background-color: var(--tg-color-action-disabled-background);
    color: var(--tg-color-action-disabled-text);
    border-color: transparent;
    cursor: not-allowed;
  }
  :host([variant='outlined']:disabled) button {
    border: 1px dashed var(--tg-color-action-disabled-text);
  }
  :host([variant='text']:disabled) button {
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
    :host([variant='outlined']:disabled) button {
      border-color: GrayText;
    }
  }
`;
