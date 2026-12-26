import { css } from 'lit';
import { estilos as estilosDoButton } from '../button/button.styles.js';

// O Icon Button reaproveita os nove papéis de ação do Button (`--_c-*`), as variantes, os estados e o anel de foco (HIST-31, DA-43):
// nenhum token novo além de `--tg-icon-button-radius`. Só muda a geometria: caixa quadrada com o lado igual à altura do Button no
// mesmo `size` (32, 40 e 48 px) e o `<tg-icon>` no tamanho correspondente (16, 24 e 32 px).
const geometria = css`
  button {
    position: relative;
    padding: 0;
    gap: 0;
    inline-size: var(--_altura);
    border-radius: var(--tg-icon-button-radius, var(--tg-button-radius, var(--tg-radius-md)));
  }
  /* Área de toque de 40 px no sm (32 px visuais): fica no próprio botão e não muda o visual nem o anel de foco (A11y, 25/12). */
  :host([size='sm']) button::after {
    content: '';
    position: absolute;
    /* O inset conta a partir da borda interna (1 px de borda): 0,25 rem + 1 px de cada lado leva os 32 px a 40 px. */
    inset: calc(-0.25rem - 1px);
  }
  tg-icon {
    pointer-events: none;
  }
`;

export const estilos = [estilosDoButton, geometria];
