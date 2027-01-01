import { LitElement, html, type TemplateResult } from 'lit';
import { converterInteiro } from '../atributos.js';
import { avisar, registrar } from '../registro.js';
import { estilos } from './grid-item.styles.js';

/**
 * Grid Item: filho do `tg-grid` que ocupa `span` colunas. Um `span` maior que as colunas da grade é limitado a elas.
 *
 * @tag tg-grid-item
 * @slot - O conteúdo da célula.
 */
export class TgGridItem extends LitElement {
  static override styles = estilos;

  static override properties = {
    span: { reflect: true, converter: converterInteiro('tg-grid-item', 'span', 1, 12, 1) },
  };

  /** Número de colunas que o item ocupa, de 1 a 12. */
  declare span: number;

  constructor() {
    super();
    this.span = 1;
  }

  override updated(): void {
    // Só o filho direto participa da grade. `columns` fora da faixa vale 12, como no CSS.
    const grade = this.parentElement;
    if (grade?.localName !== 'tg-grid') return;
    const lido = Number(grade.getAttribute('columns') ?? 12);
    const colunas = Number.isInteger(lido) && lido >= 1 && lido <= 12 ? lido : 12;
    if (this.span > colunas) avisar(`<tg-grid-item> span="${this.span}" é maior que columns="${colunas}"; ocupa ${colunas}.`);
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-grid-item', TgGridItem);

declare global {
  interface HTMLElementTagNameMap {
    'tg-grid-item': TgGridItem;
  }
}
