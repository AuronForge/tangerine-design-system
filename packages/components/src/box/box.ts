import { LitElement, html, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { ESPACOS, type TgSpace } from '../espaco.js';
import { registrar } from '../registro.js';
import { estilos } from './box.styles.js';

export type { TgSpace } from '../espaco.js';
export type TgBoxSurface = 'none' | 'default' | 'subtle';

const SUPERFICIES: readonly TgBoxSurface[] = ['none', 'default', 'subtle'];

/**
 * Box: caixa com espaçamento interno e fundo vindos dos tokens. Sem papel ARIA, sem foco e sem eventos: o conteúdo é lido como se a caixa
 * não existisse. Para um landmark, coloque o `<main>`, `<section>` etc. dentro ou em volta.
 *
 * @tag tg-box
 * @slot - O conteúdo da caixa.
 */
export class TgBox extends LitElement {
  static override styles = estilos;

  static override properties = {
    padding: { reflect: true, converter: converterLista('tg-box', 'padding', ESPACOS, 'none') },
    surface: { reflect: true, converter: converterLista('tg-box', 'surface', SUPERFICIES, 'none') },
  };

  /** Espaçamento interno: `none`, `xs` (4 px), `sm` (8 px), `md` (16 px), `lg` (24 px) ou `xl` (32 px). */
  declare padding: TgSpace;
  /** Fundo: `none` (sem fundo), `default` (a cor da página) ou `subtle`. */
  declare surface: TgBoxSurface;

  constructor() {
    super();
    this.padding = 'none';
    this.surface = 'none';
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-box', TgBox);

declare global {
  interface HTMLElementTagNameMap {
    'tg-box': TgBox;
  }
}
