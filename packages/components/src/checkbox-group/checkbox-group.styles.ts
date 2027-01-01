import { css } from 'lit';

// O <fieldset> perde a moldura nativa; a <legend> tem o estilo do rótulo dos outros campos. O vão do conjunto é o `gap` de `.campo`, mas
// a <legend> fica fora do fluxo flex do fieldset, então a margem de baixo é dela.
export const estilos = css`
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
  }
  legend {
    color: var(--tg-color-text-primary);
    font-size: var(--tg-font-size-sm, 0.875rem);
    font-weight: var(--tg-font-weight-medium);
    line-height: var(--tg-font-line-height-control, 1.25);
    margin-block-end: 0.25rem;
    padding: 0;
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
