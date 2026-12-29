import { LitElement, html, type PropertyValues, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { avisar, registrar } from '../registro.js';
import { estilos } from './skeleton.styles.js';

export type TgSkeletonVariant = 'text' | 'rect' | 'circle';

const VARIANTES: readonly TgSkeletonVariant[] = ['text', 'rect', 'circle'];
const MAXIMO_DE_LINHAS = 20;

/** Número do atributo `lines`. Ausente é 1; vazio ou texto vira `NaN`, que `willUpdate` trata com aviso. */
const numero = {
  fromAttribute: (valor: string | null): number => (valor === null ? 1 : valor.trim() ? Number(valor) : Number.NaN),
};

/**
 * Skeleton: espaço reservado, decorativo, para um conteúdo que ainda está carregando. O tamanho é do produto, por `width` e `height` no elemento.
 * Fica fora da leitura de tela e não anuncia nada: marque o contêiner com `aria-busy="true"` enquanto ele carrega.
 * Com `prefers-reduced-motion`, fica parado.
 *
 * @tag tg-skeleton
 * @csspart base - Cada forma desenhada: uma por linha em `text`, e uma só em `rect` e `circle`.
 * @cssprop [--tg-skeleton-radius=var(--tg-radius-sm)] - Raio da borda, só em `rect`.
 */
export class TgSkeleton extends LitElement {
  static override styles = estilos;

  static override properties = {
    variant: { reflect: true, converter: converterLista('tg-skeleton', 'variant', VARIANTES, 'text') },
    lines: { converter: numero, reflect: true },
  };

  /** Forma: `text` (linhas de texto), `rect` (retângulo) ou `circle` (círculo). */
  declare variant: TgSkeletonVariant;
  /** Número de linhas de `text`, de 1 a 20. Com mais de uma, a última tem 60% da largura. */
  declare lines: number;

  readonly #internals: ElementInternals = this.attachInternals();

  constructor() {
    super();
    this.variant = 'text';
    this.lines = 1;
    this.#internals.ariaHidden = 'true';
  }

  override willUpdate(mudancas: PropertyValues<this>): void {
    if (mudancas.has('lines')) this.lines = this.#normalizar(this.lines);
  }

  /** Inteiro de 1 a 20. Acima de 20 vale 20; abaixo de 1 ou fora de inteiro vale 1. Os dois casos avisam. */
  #normalizar(valor: number | null | undefined): number {
    if (valor === undefined || valor === null) return 1;
    if (Number.isInteger(valor) && valor >= 1 && valor <= MAXIMO_DE_LINHAS) return valor;
    const usado = Number.isInteger(valor) && valor > MAXIMO_DE_LINHAS ? MAXIMO_DE_LINHAS : 1;
    avisar(`<tg-skeleton> lines=${valor} é inválido; usando ${usado}. Informe um inteiro de 1 a ${MAXIMO_DE_LINHAS}.`);
    return usado;
  }

  override render(): TemplateResult | TemplateResult[] {
    if (this.variant === 'rect') return html`<div part="base" class="forma retangulo"></div>`;
    if (this.variant === 'circle') return html`<div part="base" class="forma circulo"></div>`;
    return Array.from({ length: this.lines }, () => html`<div class="linha"><div part="base" class="forma"></div></div>`);
  }
}

registrar('tg-skeleton', TgSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'tg-skeleton': TgSkeleton;
  }
}
