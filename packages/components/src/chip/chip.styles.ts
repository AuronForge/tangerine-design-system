import { css } from 'lit';

// Pílula de 24 px (sm) e 32 px (md), texto de 14 e 16 px com peso 500 (PD, HIST-39). Só tokens semânticos existentes (contrato 1.6).
// outlined: fundo da superfície e borda do campo; filled: fundo suave, sem borda. A cor de ação entra só no selecionado (primária).
// Hover do filled (PD, 29/12): um degrau mais escuro que o repouso, com token próprio e sem trocar a borda.
export const estilos = css`
  :host {
    display: inline-flex;
    --_altura: 2rem;
    --_padding: 0.75rem;
    --_fonte: var(--tg-font-size-md, 1rem);
    --_bg: var(--tg-color-surface);
    --_fg: var(--tg-color-text-primary);
    --_borda: var(--tg-color-border-field);
    --_borda-hover: var(--tg-color-border-field-hover);
  }
  :host([size='sm']) {
    --_altura: 1.5rem;
    --_padding: 0.5rem;
    --_fonte: var(--tg-font-size-sm, 0.875rem);
  }
  :host([variant='filled']) {
    --_bg: var(--tg-color-surface-subtle);
    --_borda: transparent;
    --_borda-hover: transparent;
  }
  :host([hidden]) {
    display: none;
  }
  .chip {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-block-size: var(--_altura);
    padding-inline: var(--_padding);
    border: 1px solid var(--_borda);
    border-radius: var(--tg-chip-radius, 999px);
    background-color: var(--_bg);
    color: var(--_fg);
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
    font-size: var(--_fonte);
    font-weight: var(--tg-font-weight-medium, 500);
    line-height: var(--tg-font-line-height-control, 1.25);
    transition:
      background-color 100ms,
      color 100ms,
      border-color 100ms;
  }
  button.chip {
    margin: 0;
    cursor: pointer;
  }
  button.chip:hover {
    border-color: var(--_borda-hover);
  }
  .rotulo {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  /* Selecionado (só no modo de seleção): tinta da cor de ação primária, com borda e texto da família. */
  :host([selectable][selected]:not([removable])) {
    --_bg: var(--tg-color-action-primary-background-hover);
    --_fg: var(--tg-color-action-primary-text);
    --_borda: var(--tg-color-action-primary-border);
    --_borda-hover: var(--tg-color-action-primary-border);
  }
  /* Modo de seleção: a segunda pista do selecionado (PD e Acessibilidade, 29/12) é o check de 16 px antes do rótulo, decorativo (o estado vai em aria-pressed).
     O espaço do check é reservado também sem seleção, e o padding inicial encolhe na mesma medida, então o chip não muda de tamanho ao alternar. */
  :host([selectable]:not([removable])) .chip {
    padding-inline-start: calc(var(--_padding) - 0.25rem);
  }
  .marca {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
  }
  .marca tg-icon {
    --tg-icon-size-sm: 1.25rem;
    margin: -0.125rem;
    color: var(--_fg);
  }
  /* Botão de remoção: área de toque de 24 px com o ícone de 16 px (o ícone tem 2 px de respiro, então a caixa dele é de 20 px). */
  .remover {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    margin: -1px -0.25rem -1px 0;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .remover tg-icon {
    --tg-icon-size-sm: 1.25rem;
  }
  :host([variant='filled']:not([selected])) button.chip:hover:not(:disabled) {
    background-color: var(--tg-color-surface-subtle-hover);
  }
  .remover:hover {
    background-color: var(--tg-color-surface-subtle);
  }
  :host([variant='filled']) .remover:hover {
    background-color: var(--tg-color-surface);
  }
  .chip:focus-visible,
  .remover:focus-visible {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  :host([disabled]) {
    --_fg: var(--tg-color-text-disabled);
  }
  :host([disabled]) .chip {
    border-style: dashed;
    border-color: var(--tg-color-border-field);
  }
  :host([disabled][variant='filled']) .chip {
    border-color: var(--tg-color-border-field);
  }
  :host([disabled]) button,
  :host([disabled]) button.chip:hover {
    cursor: not-allowed;
    border-color: var(--tg-color-border-field);
  }
  :host([disabled]) .remover:hover {
    background: transparent;
  }
  @media (prefers-reduced-motion: reduce) {
    .chip {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    .chip {
      border-color: ButtonText;
      forced-color-adjust: auto;
    }
    .marca tg-icon {
      color: currentColor;
    }
    :host([selectable][selected]:not([removable])) .chip {
      forced-color-adjust: none;
      border-color: Highlight;
      background-color: Highlight;
      color: HighlightText;
    }
    :host([disabled]) .chip {
      border-color: GrayText;
      color: GrayText;
    }
    .chip:focus-visible,
    .remover:focus-visible {
      outline-color: Highlight;
    }
  }
`;
