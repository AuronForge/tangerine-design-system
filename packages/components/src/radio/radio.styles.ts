import { css } from 'lit';

// Círculo de 20 px com ponto de 10 px (PD, como a caixa do Checkbox). O foco fica no host (tabindex itinerante do grupo), mas o anel é
// desenhado no círculo; o host não tem outline. Só tokens semânticos existentes (contrato 1.6).
export const estilos = css`
  :host {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    min-block-size: 1.5rem;
    box-sizing: border-box;
    outline: none;
    cursor: pointer;
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
    --_borda: var(--tg-color-border-field);
    --_borda-hover: var(--tg-color-border-field-hover);
  }
  :host([hidden]) {
    display: none;
  }
  .circulo {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    box-sizing: border-box;
    margin-block: 0.125rem;
    border: 1px solid var(--_borda);
    border-radius: 50%;
    background-color: var(--tg-color-surface);
    transition: border-color 100ms;
  }
  :host(:hover) .circulo {
    border-color: var(--_borda-hover);
  }
  .ponto {
    inline-size: 0.625rem;
    block-size: 0.625rem;
    border-radius: 50%;
    background-color: var(--tg-color-action-primary);
    transform: scale(0);
    transition: transform 100ms;
  }
  :host(:state(checked)) .circulo {
    border-color: var(--tg-color-action-primary);
    border-width: 2px;
  }
  :host(:state(checked)) .ponto {
    transform: scale(1);
  }
  :host(:focus-visible) .circulo {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  .texto {
    flex: 1;
    min-block-size: 1.5rem;
    box-sizing: border-box;
    padding-block: 0.125rem;
    color: var(--tg-color-text-primary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    font-weight: var(--tg-font-weight-medium);
    line-height: var(--tg-font-line-height-control, 1.25);
  }
  :host(:state(desativado)) {
    cursor: not-allowed;
  }
  :host(:state(desativado)) .circulo {
    background-color: var(--tg-color-surface-subtle);
    border-color: var(--tg-color-border-field);
    border-style: dashed;
  }
  :host(:state(desativado)) .ponto {
    background-color: var(--tg-color-text-disabled);
  }
  :host(:state(desativado)) .texto {
    color: var(--tg-color-text-disabled);
  }
    @media (prefers-reduced-motion: reduce) {
    .circulo,
    .ponto {
      transition-duration: 0ms;
    }
  }
  @media (forced-colors: active) {
    .circulo {
      border-color: FieldText;
    }
    .ponto {
      background-color: Highlight;
    }
    :host(:state(checked)) .circulo {
      border-color: Highlight;
    }
    :host(:focus-visible) .circulo {
      outline-color: Highlight;
    }
    :host(:state(desativado)) .circulo {
      border-color: GrayText;
    }
    :host(:state(desativado)) .ponto {
      background-color: GrayText;
    }
    :host(:state(desativado)) .texto {
      color: GrayText;
    }
  }
`;
