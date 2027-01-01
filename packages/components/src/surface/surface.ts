import { LitElement, html, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { ESPACOS, type TgSpace } from '../espaco.js';
import { registrar } from '../registro.js';
import { estilos } from './surface.styles.js';

export type { TgSpace } from '../espaco.js';
export type TgSurfaceElevation = 'none' | 'low' | 'high';
export type TgSurfaceBackground = 'none' | 'raised' | 'subtle';

const ELEVACOES: readonly TgSurfaceElevation[] = ['none', 'low', 'high'];
const FUNDOS: readonly TgSurfaceBackground[] = ['none', 'raised', 'subtle'];

/**
 * Surface: cartão visual sem ação, com borda, raio e sombra vindos dos tokens. Sem papel ARIA, sem foco e sem eventos: o conteúdo é lido como
 * se o cartão não existisse. Para um landmark, coloque o `<section>`, `<article>` etc. dentro ou em volta.
 *
 * @tag tg-surface
 * @slot - O conteúdo do cartão.
 * @cssprop --tg-surface-radius - Raio da borda (padrão: `--tg-radius-md`, 8 px).
 */
export class TgSurface extends LitElement {
  static override styles = estilos;

  static override properties = {
    elevation: { reflect: true, converter: converterLista('tg-surface', 'elevation', ELEVACOES, 'none') },
    padding: { reflect: true, converter: converterLista('tg-surface', 'padding', ESPACOS, 'md') },
    surface: { reflect: true, converter: converterLista('tg-surface', 'surface', FUNDOS, 'none') },
  };

  /** Elevação pela sombra do tema: `none` (sem sombra), `low` (`--tg-shadow-sm`) ou `high` (`--tg-shadow-md`). */
  declare elevation: TgSurfaceElevation;
  /** Espaçamento interno: `none`, `xs` (4 px), `sm` (8 px), `md` (16 px), `lg` (24 px) ou `xl` (32 px). */
  declare padding: TgSpace;
  /** Fundo: `none` (sem fundo), `raised` (a superfície elevada do tema) ou `subtle`. */
  declare surface: TgSurfaceBackground;

  constructor() {
    super();
    this.elevation = 'none';
    this.padding = 'md';
    this.surface = 'none';
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-surface', TgSurface);

declare global {
  interface HTMLElementTagNameMap {
    'tg-surface': TgSurface;
  }
}
