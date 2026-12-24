import { LitElement, html, type TemplateResult } from 'lit';
import { avisar, registrar } from '../registro.js';
import { estilos } from './text.styles.js';

export type TgTextVariant = 'body' | 'body-sm' | 'caption' | 'label';
export type TgTextAs = 'p' | 'span';
export type TgTextTone = 'primary' | 'secondary';

const VARIANTES: readonly TgTextVariant[] = ['body', 'body-sm', 'caption', 'label'];
const ELEMENTOS: readonly TgTextAs[] = ['p', 'span'];
const TONS: readonly TgTextTone[] = ['primary', 'secondary'];

/** Valor inválido cai no padrão e avisa (só em desenvolvimento). */
function converter<T extends string>(nome: string, validos: readonly T[], padrao: T) {
  return {
    fromAttribute(valor: string | null): T {
      if (valor === null) return padrao;
      if ((validos as readonly string[]).includes(valor)) return valor as T;
      avisar(`<tg-text> ${nome}="${valor}" é inválido; usando "${padrao}". Valores aceitos: ${validos.join(', ')}.`);
      return padrao;
    },
  };
}

/**
 * Texto do Tangerine: tipografia do corpo, em quatro variantes. O texto fica no light DOM, por slot.
 *
 * @tag tg-text
 * @slot - O texto.
 * @csspart text - O `<p>` ou `<span>` interno.
 */
export class TgText extends LitElement {
  static override styles = estilos;

  static override properties = {
    variant: {
      reflect: true,
      converter: converter('variant', VARIANTES, 'body'),
    },
    as: { reflect: true, converter: converter('as', ELEMENTOS, 'p') },
    tone: { reflect: true, converter: converter('tone', TONS, 'primary') },
  };

  /** Variante tipográfica. */
  declare variant: TgTextVariant;
  /** Elemento interno: `p` para parágrafo, `span` para texto em linha. O produto escolhe a semântica. */
  declare as: TgTextAs;
  /** Cor do texto: `primary` ou `secondary`, as duas com contraste de 4,5:1. */
  declare tone: TgTextTone;

  constructor() {
    super();
    this.variant = 'body';
    this.as = 'p';
    this.tone = 'primary';
  }

  override willUpdate(): void {
    // Atribuição por propriedade com valor fora da lista (o atributo já passa pelo conversor).
    if (!VARIANTES.includes(this.variant)) {
      avisar(`<tg-text> variant="${String(this.variant)}" é inválido; usando "body". Valores aceitos: ${VARIANTES.join(', ')}.`);
      this.variant = 'body';
    }
    if (!ELEMENTOS.includes(this.as)) {
      avisar(`<tg-text> as="${String(this.as)}" é inválido; usando "p". Valores aceitos: ${ELEMENTOS.join(', ')}.`);
      this.as = 'p';
    }
    if (!TONS.includes(this.tone)) {
      avisar(`<tg-text> tone="${String(this.tone)}" é inválido; usando "primary". Valores aceitos: ${TONS.join(', ')}.`);
      this.tone = 'primary';
    }
  }

  override render(): TemplateResult {
    return this.as === 'span' ? html`<span part="text" class="text"><slot></slot></span>` : html`<p part="text" class="text"><slot></slot></p>`;
  }
}

registrar('tg-text', TgText);

declare global {
  interface HTMLElementTagNameMap {
    'tg-text': TgText;
  }
}
