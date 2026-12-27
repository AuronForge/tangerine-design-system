import { css } from 'lit';

export const estilos = css`
  input {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: var(--_altura);
    padding-inline: var(--_padding);
    border: 1px solid var(--_borda);
    border-radius: var(--tg-field-radius, var(--tg-radius-md));
    background-color: var(--tg-color-surface);
    color: var(--tg-color-text-primary);
    font-family: inherit;
    font-size: var(--_fonte);
    line-height: var(--tg-font-line-height-control, 1.25);
    transition:
      border-color 100ms,
      background-color 100ms;
  }
  input::placeholder {
    color: var(--tg-color-text-secondary);
    opacity: 1;
  }
  input:hover {
    border-color: var(--_borda-hover);
  }
  input:focus-visible {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  /* Estado de erro: contorno na cor de erro, além do ícone e do texto (pista que não depende só da cor). */
  :host([invalid]) input,
  :host(:state(user-invalid)) input {
    border-color: var(--tg-color-feedback-error);
    border-width: 2px;
  }
  input:disabled {
    background-color: var(--tg-color-surface-subtle);
    color: var(--tg-color-text-disabled);
    border-color: var(--tg-color-border-field);
    border-style: dashed;
    cursor: not-allowed;
  }
  input:disabled::placeholder {
    color: var(--tg-color-text-disabled);
  }
  input:read-only:not(:disabled) {
    background-color: var(--tg-color-surface-subtle);
  }
  @media (prefers-reduced-motion: reduce) {
    input {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    input {
      border-color: FieldText;
    }
    input:disabled {
      border-color: GrayText;
      color: GrayText;
    }
    input:focus-visible {
      outline-color: Highlight;
    }
  }
`;
