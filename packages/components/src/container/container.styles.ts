import { css } from 'lit';

// O próprio host é o contêiner (DA-52). As larguras são os `breakpoint.*` dos tokens em rem (DA-52a), conferidas por teste, e a
// `--tg-container-max-width` do produto substitui a do `size`. `inline-size: 100%` mantém a largura dentro de um flex, com a margem automática.
export const estilos = css`
  :host {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: var(--tg-container-max-width, 64rem);
    margin-inline: auto;
    padding-inline: var(--tg-space-md, 1rem);
  }
  :host([hidden]) {
    display: none;
  }
  :host([size='sm']) {
    max-inline-size: var(--tg-container-max-width, 40rem);
  }
  :host([size='md']) {
    max-inline-size: var(--tg-container-max-width, 48rem);
  }
  :host([size='xl']) {
    max-inline-size: var(--tg-container-max-width, 80rem);
  }
  :host([size='full']) {
    max-inline-size: var(--tg-container-max-width, none);
  }
  slot {
    display: contents;
  }
`;
