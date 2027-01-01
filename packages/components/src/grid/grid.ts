import { LitElement, html, type PropertyValues, type TemplateResult } from 'lit';
import { converterInteiro, converterLista } from '../atributos.js';
import { ESPACOS, type TgSpace } from '../espaco.js';
import { registrar } from '../registro.js';
import { estilos } from './grid.styles.js';

export type { TgSpace } from '../espaco.js';

/**
 * Grid: grade de 1 a 12 colunas iguais. Sem papel ARIA, sem foco e sem eventos: a ordem de leitura é a do código. Para um filho ocupar
 * mais de uma coluna, use `tg-grid-item`.
 *
 * @tag tg-grid
 * @slot - Os itens da grade.
 */
export class TgGrid extends LitElement {
  static override styles = estilos;

  static override properties = {
    columns: { reflect: true, converter: converterInteiro('tg-grid', 'columns', 1, 12, 12) },
    gap: { reflect: true, converter: converterLista('tg-grid', 'gap', ESPACOS, 'md') },
  };

  /** Número de colunas, de 1 a 12. */
  declare columns: number;
  /** Espaço entre as células: `none`, `xs`, `sm`, `md`, `lg` ou `xl`. Abaixo de 640 px de tela, `xl` vale `sm`. */
  declare gap: TgSpace;

  constructor() {
    super();
    this.columns = 12;
    this.gap = 'md';
  }

  override updated(mudou: PropertyValues<this>): void {
    // Trocar `columns` depois refaz o aviso dos itens (na primeira renderização eles já conferem sozinhos).
    if (mudou.get('columns') === undefined) return;
    this.querySelectorAll<LitElement>(':scope > tg-grid-item').forEach((item) => item.requestUpdate());
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-grid', TgGrid);

declare global {
  interface HTMLElementTagNameMap {
    'tg-grid': TgGrid;
  }
}
