import { css } from 'lit';

// Pílula sem borda, sempre preenchida (PD, HIST-38): sm 20 px (texto 12 px, padding 6 px) e md 24 px (texto 14 px, padding 8 px), peso 500.
// Largura mínima = altura, então um dígito é um círculo. Só tokens semânticos existentes (contrato 1.6).
// primary, secondary e tertiary: fundo de ação com `text-on-action-*`; neutral: `surface-subtle` com `text-primary`.
// O ponto (sem texto) é um círculo de 8 px (sm) ou 10 px (md): medida minha, a PD confirma no PR.
export const estilos = css`
  :host {
    display: inline-flex;
    vertical-align: middle;
    --_altura: 1.5rem;
    --_padding: 0.5rem;
    --_fonte: var(--tg-font-size-sm, 0.875rem);
    --_ponto: 0.625rem;
    --_bg: var(--tg-color-surface-subtle);
    --_fg: var(--tg-color-text-primary);
    /* Ponto neutro: surface-subtle some no fundo (1,08:1), então o ponto usa text-secondary (decisão da PD, 7,4:1 no claro e 7,8:1 no escuro; WCAG 1.4.11 pede 3:1). */
    --_bg-ponto: var(--tg-color-text-secondary);
  }
  :host([size='sm']) {
    --_altura: 1.25rem;
    --_padding: 0.375rem;
    --_fonte: var(--tg-font-size-xs, 0.75rem);
    --_ponto: 0.5rem;
  }
  :host([color='primary']) {
    --_bg: var(--tg-color-action-primary);
    --_bg-ponto: var(--tg-color-action-primary);
    --_fg: var(--tg-color-text-on-action-primary);
  }
  :host([color='secondary']) {
    --_bg: var(--tg-color-action-secondary);
    --_bg-ponto: var(--tg-color-action-secondary);
    --_fg: var(--tg-color-text-on-action-secondary);
  }
  :host([color='tertiary']) {
    --_bg: var(--tg-color-action-tertiary);
    --_bg-ponto: var(--tg-color-action-tertiary);
    --_fg: var(--tg-color-text-on-action-tertiary);
  }
  :host([hidden]) {
    display: none;
  }
  .badge {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: var(--_altura);
    min-inline-size: var(--_altura);
    padding-inline: var(--_padding);
    border-radius: var(--tg-badge-radius, 999px);
    background-color: var(--_bg);
    color: var(--_fg);
    font-family: var(--tg-font-family-text, system-ui, sans-serif);
    font-size: var(--_fonte);
    font-weight: var(--tg-font-weight-medium, 500);
    line-height: var(--tg-font-line-height-control, 1.25);
    white-space: nowrap;
  }
  /* Um caractere só: círculo perfeito (a largura mínima é a altura e o padding não a aumenta). */
  .badge.unico {
    padding-inline: 0;
  }
  /* Ponto: sem texto, só a forma. */
  .badge.ponto {
    min-block-size: 0;
    min-inline-size: 0;
    padding: 0;
    block-size: var(--_ponto);
    inline-size: var(--_ponto);
    background-color: var(--_bg-ponto);
  }
  /* Texto só para leitor de tela: fica dentro do badge e entra na árvore de acessibilidade. */
  .so-leitor {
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
  @media (forced-colors: active) {
    .badge {
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
    }
  }
`;
