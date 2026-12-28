import { css } from 'lit';

// Trilho de 40 × 24 px, botão de 16 px com recuo de 4 px (PD). O <input> nativo fica por cima do trilho, com opacity 0: mantém o foco,
// o Espaço e o anúncio nativos. O texto de estado fica ao lado do trilho, fora do <label>. Só tokens semânticos existentes (contrato 1.6).
export const estilos = css`
  /* Rótulo à esquerda, trilho e texto de estado à direita (o DOM tem o controle primeiro, para o foco seguir o trilho). */
  .linha {
    display: flex;
    flex-direction: row-reverse;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }
  .linha label {
    flex: 1;
    min-block-size: 1.5rem;
    box-sizing: border-box;
    padding-block: 0.125rem;
    cursor: pointer;
  }
  .campo-ao-lado [part='hint'] {
    margin-inline-start: 0;
  }
  .controle-switch {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 1.5rem;
  }
  .trilho {
    position: relative;
    flex: none;
    inline-size: 2.5rem;
    block-size: 1.5rem;
    box-sizing: border-box;
    border: 1px solid var(--_borda);
    border-radius: 999px;
    background-color: var(--tg-color-surface-subtle);
    transition:
      background-color 100ms,
      border-color 100ms;
  }
  .trilho:hover {
    border-color: var(--_borda-hover);
  }
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    z-index: 1;
  }
  .botao {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 0.1875rem;
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: -0.5rem;
    border-radius: 50%;
    background-color: var(--tg-color-text-secondary);
    transition:
      transform 100ms,
      background-color 100ms;
    pointer-events: none;
  }
  :host(:state(checked)) .trilho {
    background-color: var(--tg-color-action-primary);
    border-color: var(--tg-color-action-primary);
  }
  :host(:state(checked):not(:disabled)) .trilho:hover {
    background-color: var(--tg-color-action-primary-hover);
    border-color: var(--tg-color-action-primary-hover);
  }
  :host(:state(checked)) .botao {
    background-color: var(--tg-color-text-on-action-primary);
    transform: translateX(1rem);
  }
  :host(:dir(rtl):state(checked)) .botao {
    transform: translateX(-1rem);
  }
  .estado {
    min-inline-size: 4.5ch;
    color: var(--tg-color-text-primary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    line-height: var(--tg-font-line-height-control, 1.25);
  }
  .trilho:has(input:focus-visible) {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  :host(:disabled) .trilho {
    background-color: var(--tg-color-surface-subtle);
    border-color: var(--tg-color-border-field);
    border-style: dashed;
  }
  :host(:disabled) .botao {
    background-color: var(--tg-color-text-disabled);
  }
  :host(:disabled) .estado {
    color: var(--tg-color-text-disabled);
  }
  :host(:disabled) input,
  :host(:disabled) .linha label {
    cursor: not-allowed;
  }
  @media (prefers-reduced-motion: reduce) {
    .trilho,
    .botao {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    .trilho {
      border-color: FieldText;
    }
    .botao {
      background-color: FieldText;
    }
    :host(:state(checked)) .trilho {
      background-color: Highlight;
      border-color: Highlight;
    }
    :host(:state(checked)) .botao {
      background-color: HighlightText;
    }
    :host(:disabled) .trilho {
      border-color: GrayText;
    }
    :host(:disabled) .botao {
      background-color: GrayText;
    }
    .trilho:has(input:focus-visible) {
      outline-color: Highlight;
    }
  }
`;
