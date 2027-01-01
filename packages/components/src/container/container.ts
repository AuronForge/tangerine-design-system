import { LitElement, html, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { registrar } from '../registro.js';
import { estilos } from './container.styles.js';

export type TgContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const TAMANHOS: readonly TgContainerSize[] = ['sm', 'md', 'lg', 'xl', 'full'];

/**
 * Container: limita a largura do conteúdo e o centraliza, com 16 px de margem lateral. Sem papel ARIA, sem foco e sem eventos: não é um
 * marco, então coloque o `<main>` dentro ou em volta.
 *
 * @tag tg-container
 * @slot - O conteúdo.
 * @cssprop --tg-container-max-width - Largura máxima da caixa, no lugar da do `size`.
 */
export class TgContainer extends LitElement {
  static override styles = estilos;

  static override properties = {
    size: { reflect: true, converter: converterLista('tg-container', 'size', TAMANHOS, 'lg') },
  };

  /** Largura máxima da caixa, com a margem lateral: `sm` (640 px), `md` (768 px), `lg` (1024 px), `xl` (1280 px) ou `full` (sem limite). */
  declare size: TgContainerSize;

  constructor() {
    super();
    this.size = 'lg';
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-container', TgContainer);

declare global {
  interface HTMLElementTagNameMap {
    'tg-container': TgContainer;
  }
}
