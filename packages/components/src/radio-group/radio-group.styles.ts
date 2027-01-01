import { css } from 'lit';

// A legenda faz o papel do rótulo (estilo igual ao `label` dos outros campos). As opções ficam em coluna ou em linha (`orientation`).
export const estilos = css`
  .legenda {
    color: var(--tg-color-text-primary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    font-weight: var(--tg-font-weight-medium);
    line-height: var(--tg-font-line-height-control, 1.25);
  }
  .grupo {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .grupo.horizontal {
    flex-direction: row;
    flex-wrap: wrap;
    column-gap: 1.5rem;
  }
`;
