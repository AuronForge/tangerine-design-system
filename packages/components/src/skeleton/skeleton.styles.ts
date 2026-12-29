import { css } from 'lit';

// Formas (PD, HIST-41): text (barras com raio sm), rect (raio sm, por --tg-skeleton-radius) e circle. O tamanho é do produto, por CSS no host.
// Movimento só dentro de `prefers-reduced-motion: no-preference` (P6): fora dele a forma é uma cor lisa e parada.
export const estilos = css`
  :host {
    display: block;
  }
  :host([variant='rect']) {
    display: grid;
  }
  /* Um contêiner de tamanho: a forma mede o menor lado do host. Com só um dos lados definido, o outro o acompanha. */
  :host([variant='circle']) {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    container-type: size;
  }
  :host([hidden]) {
    display: none;
  }
  .forma {
    box-sizing: border-box;
    background-color: var(--tg-color-surface-placeholder);
  }
  /* Cada linha ocupa a altura da linha do tg-text md, para o texto real entrar sem deslocar a página; a barra tem a altura da letra. */
  .linha {
    display: flex;
    align-items: center;
    block-size: calc(var(--tg-font-size-md, 1rem) * var(--tg-font-line-height-body, 1.5));
  }
  .linha .forma {
    inline-size: 100%;
    block-size: var(--tg-font-size-md, 1rem);
    border-radius: var(--tg-radius-sm, 4px);
  }
  .linha:last-child:not(:first-child) .forma {
    inline-size: 60%;
  }
  .retangulo {
    border-radius: var(--tg-skeleton-radius, var(--tg-radius-sm, 4px));
  }
  .circulo {
    inline-size: min(100cqi, 100cqb);
    block-size: min(100cqi, 100cqb);
    border-radius: 50%;
  }
  /* O pico do brilho se afasta da superfície, nunca chega a ela: a forma fica visível em todos os quadros (PD). */
  @media (prefers-reduced-motion: no-preference) {
    .forma {
      background-image: linear-gradient(90deg, transparent 25%, var(--tg-color-border-divider) 50%, transparent 75%);
      background-size: 200% 100%;
      animation: brilhar 1.5s linear infinite;
    }
  }
  @keyframes brilhar {
    from {
      background-position: 150% 0;
    }
    to {
      background-position: -50% 0;
    }
  }
  /* As cores forçadas apagam o fundo: o contorno mantém a forma visível. */
  @media (forced-colors: active) {
    .forma {
      border: 1px solid GrayText;
      background-image: none;
      animation: none;
    }
  }
`;
