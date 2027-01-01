import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './badge.styles.js';

export type TgBadgeColor = 'primary' | 'secondary' | 'tertiary' | 'neutral';
export type TgBadgeSize = 'sm' | 'md';

const CORES: readonly TgBadgeColor[] = ['primary', 'secondary', 'tertiary', 'neutral'];
const TAMANHOS: readonly TgBadgeSize[] = ['sm', 'md'];

/** Inteiro não negativo (`count`). `null` (atributo ausente) fica `undefined`; negativo, decimal ou texto avisa e vale 0. */
const contagem = {
  fromAttribute(valor: string | null): number | undefined {
    if (valor === null) return undefined;
    if (/^\d+$/.test(valor.trim())) return Number(valor);
    avisar(`<tg-badge> count="${valor}" é inválido; usando 0. Informe um inteiro maior ou igual a 0.`);
    return 0;
  },
};

/** Inteiro positivo (`max`). Atributo ausente ou inválido cai em 99 (o inválido avisa). */
const limite = {
  fromAttribute(valor: string | null): number {
    if (valor === null) return 99;
    if (/^\d+$/.test(valor.trim()) && Number(valor) >= 1) return Number(valor);
    avisar(`<tg-badge> max="${valor}" é inválido; usando 99. Informe um inteiro maior ou igual a 1.`);
    return 99;
  },
};

/**
 * Badge: marca de status ou contagem, só de exibição (sem foco e sem eventos). Mostra um texto curto (`label`), um número (`count`, com `max`
 * e "99+") ou, sem nenhum dos dois, um ponto. O texto visível fica escondido do leitor de tela e um texto oculto traz o que deve ser lido:
 * o número completo, o `accessible-label` ou o `label`. O ponto sem `accessible-label` é decorativo (`aria-hidden`).
 *
 * @tag tg-badge
 * @csspart base - O contêiner do badge (a pílula ou o ponto).
 * @cssprop [--tg-badge-radius=999px] - Raio da borda do badge.
 */
export class TgBadge extends LitElement {
  static override styles = estilos;

  static override properties = {
    label: { reflect: true },
    count: { converter: contagem, reflect: true },
    max: { converter: limite, reflect: true },
    color: { reflect: true, converter: converterLista('tg-badge', 'color', CORES, 'neutral') },
    size: { reflect: true, converter: converterLista('tg-badge', 'size', TAMANHOS, 'md') },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
  };

  /** Texto curto do badge, como "Novo". Use `label` ou `count`; com os dois vale `count`. */
  declare label: string;
  /** Contagem, inteira e maior ou igual a 0. Zero mostra "0". */
  declare count: number | undefined;
  /** Limite da contagem: acima dele o badge mostra `{max}+`. */
  declare max: number;
  /** Cor: `primary`, `secondary`, `tertiary` ou `neutral`. */
  declare color: TgBadgeColor;
  /** Altura: `sm` (20 px) ou `md` (24 px). */
  declare size: TgBadgeSize;
  /** Texto lido pelo leitor de tela no lugar do conteúdo, como "3 mensagens não lidas". Obrigatório quando o ponto informa algo. */
  declare accessibleLabel: string;

  readonly #internals: ElementInternals = this.attachInternals();
  #avisouConflito = false;

  constructor() {
    super();
    this.label = '';
    this.count = undefined;
    this.max = 99;
    this.color = 'neutral';
    this.size = 'md';
    this.accessibleLabel = '';
  }

  /** Conteúdo visível: contagem (com `max+`), rótulo ou nada (ponto). */
  get #visivel(): string {
    if (this.count !== undefined) return this.count > this.max ? `${this.max}+` : String(this.count);
    return this.label?.trim() ?? '';
  }

  /** O que o leitor de tela lê: `accessible-label`, ou o número completo, ou o rótulo. */
  get #lido(): string {
    const acessivel = this.accessibleLabel?.trim();
    if (acessivel) return acessivel;
    if (this.count !== undefined) return String(this.count);
    return this.label?.trim() ?? '';
  }

  override updated(): void {
    // Ponto sem nome é só desenho: sai da árvore de acessibilidade. Com texto ou `accessible-label`, o host é lido normalmente.
    this.#internals.ariaHidden = this.#lido ? null : 'true';
    if (!emDesenvolvimento) return;
    const conflito = this.count !== undefined && Boolean(this.label?.trim());
    if (!conflito) this.#avisouConflito = false;
    else if (!this.#avisouConflito) {
      this.#avisouConflito = true;
      avisar('<tg-badge> label e count juntos: vale count. Use um dos dois.');
    }
  }

  override render(): TemplateResult {
    const visivel = this.#visivel;
    const lido = this.#lido;
    return html`<span part="base" class=${visivel ? (visivel.length === 1 ? 'badge unico' : 'badge') : 'badge ponto'}
      >${visivel ? html`<span class="texto" aria-hidden="true">${visivel}</span>` : nothing}${lido ? html`<span class="so-leitor">${lido}</span>` : nothing}</span
    >`;
  }
}

registrar('tg-badge', TgBadge);

declare global {
  interface HTMLElementTagNameMap {
    'tg-badge': TgBadge;
  }
}
