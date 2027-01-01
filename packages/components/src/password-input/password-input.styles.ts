import { css } from 'lit';

// O `<input>` usa os estilos do Text Input; aqui só o invólucro e o botão de mostrar/ocultar (alvo de 24 px, WCAG 2.5.8).
export const estilos = css`
  .com-botao {
    position: relative;
    display: flex;
    align-items: center;
  }
  .com-botao input {
    padding-inline-end: calc(var(--_padding) + 2rem);
  }
  button {
    position: absolute;
    inset-inline-end: 0.5rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    padding: 0.25rem;
    border: 0;
    border-radius: var(--tg-radius-sm, 4px);
    background: transparent;
    color: var(--tg-color-text-secondary);
    cursor: pointer;
  }
  button:hover {
    color: var(--tg-color-text-primary);
    background-color: var(--tg-color-surface-subtle);
  }
  button:focus-visible {
    outline: var(--tg-focus-ring-width, 2px) solid var(--tg-color-focus-ring);
    outline-offset: var(--tg-focus-ring-offset, 2px);
  }
  button:disabled {
    color: var(--tg-color-text-disabled);
    cursor: not-allowed;
    background: transparent;
  }
  @media (forced-colors: active) {
    button {
      color: ButtonText;
    }
    button:disabled {
      color: GrayText;
    }
    button:focus-visible {
      outline-color: Highlight;
    }
  }
`;
