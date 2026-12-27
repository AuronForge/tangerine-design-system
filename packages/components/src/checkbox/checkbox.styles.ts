import { css } from 'lit';

// Caixa de 20 px (raio 4 px) com marca de 16 px (PD). O <input> nativo fica por cima da caixa, com opacity 0: mantém o foco, o Espaço e o
// anúncio nativos. O rótulo inteiro é área de clique, com 24 px de altura mínima. Só tokens semânticos existentes (contrato 1.6).
export const estilos = css`
  .linha {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
  }
  .linha label {
    flex: 1;
    min-block-size: 1.5rem;
    box-sizing: border-box;
    padding-block: 0.125rem;
    cursor: pointer;
  }
  /* A dica e o erro alinham com o texto do rótulo, não com a caixa (20 px da caixa + 8 px de respiro). */
  .campo-ao-lado [part='hint'],
  .campo-ao-lado [part='error'] {
    margin-inline-start: 1.75rem;
  }
  .caixa {
    position: relative;
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    box-sizing: border-box;
    margin-block: 0.125rem;
    border: 1px solid var(--_borda);
    border-radius: var(--tg-field-radius, var(--tg-radius-sm));
    background-color: var(--tg-color-surface);
    color: var(--tg-color-text-on-action-primary);
    transition:
      background-color 100ms,
      border-color 100ms;
  }
  .caixa:hover {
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
  }
  .marca {
    position: absolute;
    inset: 0;
    display: none;
    place-items: center;
    margin: auto;
    inline-size: 1rem;
    block-size: 1rem;
    pointer-events: none;
  }
  /* Marcado e misto: fundo de ação, borda de ação e a marca (forma além da cor). */
  :host(:state(checked)) .caixa,
  :host(:state(indeterminate)) .caixa {
    background-color: var(--tg-color-action-primary);
    border-color: var(--tg-color-action-primary);
  }
  :host(:state(checked)) .marca,
  :host(:state(indeterminate)) .marca {
    display: grid;
  }
  .caixa:has(input:focus-visible) {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  :host([invalid]) .caixa,
  :host(:state(user-invalid)) .caixa {
    border-color: var(--tg-color-feedback-error);
    border-width: 2px;
  }
  :host(:disabled) .caixa {
    background-color: var(--tg-color-surface-subtle);
    border-color: var(--tg-color-border-field);
    border-style: dashed;
    color: var(--tg-color-text-disabled);
  }
  :host(:disabled) input,
  :host(:disabled) .linha label {
    cursor: not-allowed;
  }
  :host(:disabled:state(checked)) .caixa,
  :host(:disabled:state(indeterminate)) .caixa {
    background-color: var(--tg-color-surface-subtle);
  }
  @media (prefers-reduced-motion: reduce) {
    .caixa {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    .caixa {
      border-color: FieldText;
      color: HighlightText;
    }
    :host(:state(checked)) .caixa,
    :host(:state(indeterminate)) .caixa {
      background-color: Highlight;
      border-color: Highlight;
    }
    :host(:disabled) .caixa {
      border-color: GrayText;
    }
    .caixa:has(input:focus-visible) {
      outline-color: Highlight;
    }
  }
`;
