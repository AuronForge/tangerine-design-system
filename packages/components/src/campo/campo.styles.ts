import { css } from 'lit';

// Estilos comuns dos campos (CampoBase). Só tokens semânticos existentes (contrato 1.6). Variável de componente: `--tg-field-radius`.
// Altura (40 px, igual ao Button md) e preenchimento horizontal (12 px dentro da borda de 1 px, sem preenchimento vertical) definidos pela Product Designer (26/12), em variáveis internas `--_altura` e `--_padding`.
export const estilosDoCampo = css`
  :host {
    display: block;
    --_altura: 2.5rem;
    --_padding: 0.75rem;
    --_fonte: var(--tg-font-size-md, 1rem);
    --_borda: var(--tg-color-border-field);
    --_borda-hover: var(--tg-color-border-field-hover);
  }
  :host([hidden]) {
    display: none;
  }
  .campo {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
  }
  label {
    color: var(--tg-color-text-primary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    font-weight: var(--tg-font-weight-medium);
    line-height: var(--tg-font-line-height-control, 1.25);
  }
  .obrigatorio {
    color: var(--tg-color-text-secondary);
    font-weight: var(--tg-font-weight-regular, 400);
  }
  /* Rótulo oculto só visualmente: continua no nome acessível (nunca display:none nem visibility:hidden). */
  .so-leitor {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
  [part='hint'] {
    color: var(--tg-color-text-secondary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    line-height: var(--tg-font-line-height-body, 1.5);
  }
  [part='error'] {
    display: flex;
    align-items: flex-start;
    gap: 0.375rem;
    color: var(--tg-color-feedback-error);
    font-size: var(--tg-font-size-sm, 0.875rem);
    line-height: var(--tg-font-line-height-body, 1.5);
  }
  [part='error'] tg-icon {
    flex: none;
    margin-block-start: 0.1875rem;
  }
  :host(:disabled) label,
  :host(:disabled) [part='hint'] {
    color: var(--tg-color-text-disabled);
  }
  @media (forced-colors: active) {
    [part='error'] {
      color: CanvasText;
    }
    :host(:disabled) label,
    :host(:disabled) [part='hint'] {
      color: GrayText;
    }
  }
`;
