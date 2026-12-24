import { LitElement, html, type TemplateResult } from 'lit';
import { avisar, registrar } from '../registro.js';
import { estilos } from './heading.styles.js';

export type TgHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type TgHeadingTone = 'primary' | 'secondary';
export type TgHeadingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';

const NIVEIS: readonly TgHeadingLevel[] = [1, 2, 3, 4, 5, 6];
const TAMANHOS: readonly TgHeadingSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];
/** Tamanho padrão de cada nível (DA-43a). Interno: é padrão visual (muda como patch, com aval da PD), então não é API pública. */
export const TAMANHO_POR_NIVEL: Readonly<Record<TgHeadingLevel, TgHeadingSize>> = { 1: '5xl', 2: '4xl', 3: '3xl', 4: '2xl', 5: 'xl', 6: 'lg' };
const TONS: readonly TgHeadingTone[] = ['primary', 'secondary'];
const NIVEL_PADRAO: TgHeadingLevel = 2;

/**
 * Título do Tangerine. O nível semântico (`level`) e o tamanho visual (`size`) são independentes.
 * O texto fica no light DOM, por slot; o shadow só aplica a tipografia e o `<hN>` nativo.
 *
 * @tag tg-heading
 * @slot - Texto do título.
 * @csspart heading - O `<hN>` nativo interno.
 */
export class TgHeading extends LitElement {
  static override styles = estilos;

  static override properties = {
    level: {
      reflect: true,
      noAccessor: true,
      converter: {
        fromAttribute: (v: string | null) => v,
        toAttribute: (v: unknown) => String(v),
      },
    },
    size: { reflect: true },
    tone: { reflect: true, converter: { fromAttribute: (v: string | null) => v ?? 'primary' } },
  };

  #nivel: TgHeadingLevel = NIVEL_PADRAO;
  /** O produto informou o `level` (atributo ou propriedade): sem isso, usar o padrão avisa. */
  #informado = false;
  #nivelAvisado: unknown;
  #tamanhoAvisado: unknown;

  /** Nível semântico do título, de 1 a 6. É escolha do produto: o componente nunca força um nível. Fora da faixa, volta para 2. */
  get level(): TgHeadingLevel {
    return this.#nivel;
  }
  set level(valor: TgHeadingLevel | string | number | null) {
    const antigo = this.#nivel;
    this.#informado = valor !== null && valor !== undefined;
    const numero = typeof valor === 'string' && valor.trim() !== '' ? Number(valor) : valor;
    this.#nivel = (NIVEIS as readonly unknown[]).includes(numero) ? (numero as TgHeadingLevel) : NIVEL_PADRAO;
    this.#nivelAvisado = this.#nivel === NIVEL_PADRAO && this.#informado && numero !== NIVEL_PADRAO ? valor : undefined;
    this.requestUpdate('level', antigo);
  }

  /** Tamanho visual. Sem valor, vale o padrão do nível. */
  declare size: TgHeadingSize | undefined;
  /** Cor do texto: `primary` ou `secondary`. */
  declare tone: TgHeadingTone;

  constructor() {
    super();
    this.tone = 'primary';
  }

  override willUpdate(): void {
    if (!TONS.includes(this.tone)) {
      avisar(`<tg-heading> tone="${String(this.tone)}" é inválido; usando "primary". Valores aceitos: ${TONS.join(', ')}.`);
      this.tone = 'primary';
    }
    if (this.#nivelAvisado !== undefined) {
      avisar(`<tg-heading> level="${String(this.#nivelAvisado)}" é inválido; usando "${NIVEL_PADRAO}". Valores aceitos: ${NIVEIS.join(', ')}.`);
      this.#nivelAvisado = undefined;
    }
    if (this.size !== undefined && this.size !== null && !TAMANHOS.includes(this.size)) {
      if (this.#tamanhoAvisado !== this.size) {
        this.#tamanhoAvisado = this.size;
        avisar(`<tg-heading> size="${String(this.size)}" é inválido; usando o padrão do nível. Valores aceitos: ${TAMANHOS.join(', ')}.`);
      }
      this.size = undefined;
    }
  }

  override firstUpdated(): void {
    if (!this.#informado) avisar(`<tg-heading> sem level: usando ${NIVEL_PADRAO}. Informe o nível pela estrutura da página.`);
  }

  override render(): TemplateResult {
    const nivel = this.#nivel;
    const classe = `heading t-${this.size ?? TAMANHO_POR_NIVEL[nivel]}`;
    const miolo = html`<slot></slot>`;
    switch (nivel) {
      case 1:
        return html`<h1 part="heading" class=${classe}>${miolo}</h1>`;
      case 3:
        return html`<h3 part="heading" class=${classe}>${miolo}</h3>`;
      case 4:
        return html`<h4 part="heading" class=${classe}>${miolo}</h4>`;
      case 5:
        return html`<h5 part="heading" class=${classe}>${miolo}</h5>`;
      case 6:
        return html`<h6 part="heading" class=${classe}>${miolo}</h6>`;
      default:
        return html`<h2 part="heading" class=${classe}>${miolo}</h2>`;
    }
  }
}

registrar('tg-heading', TgHeading);

declare global {
  interface HTMLElementTagNameMap {
    'tg-heading': TgHeading;
  }
}
