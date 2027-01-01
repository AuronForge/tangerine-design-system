import { LitElement, html, nothing, type TemplateResult } from 'lit';
import '../icon.js';
import { converterLista } from '../atributos.js';
import { ControladorDeMensagens } from '../mensagens/controlador.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './chip.styles.js';

export type TgChipVariant = 'filled' | 'outlined';
export type TgChipSize = 'sm' | 'md';

const VARIANTES: readonly TgChipVariant[] = ['filled', 'outlined'];
const TAMANHOS: readonly TgChipSize[] = ['sm', 'md'];

/**
 * Chip: etiqueta de filtro, de seleção ou de remoção. Três modos: estático (padrão, só exibe e não recebe foco), de seleção
 * (`selectable`: um `<button>` com `aria-pressed`) e de remoção (`removable`: rótulo estático e um `<button>` de remoção ao lado).
 * Com os dois atributos vale `removable`. O chip nunca sai do DOM sozinho: quem remove é o produto, que também decide o próximo foco.
 *
 * @tag tg-chip
 * @fires change - No modo de seleção, depois de `selected` mudar por ação do usuário. Não leva dados; leia `selected` no elemento.
 * @fires tg-remove - No modo de remoção, uma vez a cada ativação do botão de remoção. Sem `detail`, não cancelável; o chip permanece no DOM.
 * @csspart base - O contêiner do chip: o `<button>` no modo de seleção, ou o `<span>` nos outros modos.
 * @csspart label - O texto do chip.
 * @csspart remove - O botão de remoção (só no modo de remoção).
 * @cssprop [--tg-chip-radius=999px] - Raio da borda do chip.
 */
export class TgChip extends LitElement {
  static override styles = estilos;

  static override properties = {
    label: { reflect: true },
    variant: { reflect: true, converter: converterLista('tg-chip', 'variant', VARIANTES, 'outlined') },
    size: { reflect: true, converter: converterLista('tg-chip', 'size', TAMANHOS, 'md') },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    removable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Texto do chip. Obrigatório: sem ele o chip renderiza vazio e avisa em desenvolvimento. */
  declare label: string;
  /** Aparência: `filled` (fundo suave, sem borda) ou `outlined` (borda do campo). */
  declare variant: TgChipVariant;
  /** Altura: `sm` (24 px) ou `md` (32 px). */
  declare size: TgChipSize;
  /** Modo de seleção: o chip é um botão que alterna `selected`. */
  declare selectable: boolean;
  /** Estado selecionado do modo de seleção. Mudar por código muda a aparência, sem disparar evento. */
  declare selected: boolean;
  /** Modo de remoção: mostra o botão de remoção, que dispara `tg-remove`. Tem prioridade sobre `selectable`. */
  declare removable: boolean;
  /** Desabilita o chip. No modo estático só muda a aparência. */
  declare disabled: boolean;

  readonly #mensagens = new ControladorDeMensagens(this);
  #avisouSemRotulo = false;
  #avisouModos = false;

  constructor() {
    super();
    this.label = '';
    this.variant = 'outlined';
    this.size = 'md';
    this.selectable = false;
    this.selected = false;
    this.removable = false;
    this.disabled = false;
  }

  override updated(): void {
    if (!emDesenvolvimento) return;
    if (this.label.trim()) this.#avisouSemRotulo = false;
    else if (!this.#avisouSemRotulo) {
      this.#avisouSemRotulo = true;
      avisar('<tg-chip> sem label: o chip não tem texto. Informe label (ex.: "Design").');
    }
    if (!(this.selectable && this.removable)) this.#avisouModos = false;
    else if (!this.#avisouModos) {
      this.#avisouModos = true;
      avisar('<tg-chip> selectable e removable não se combinam; vale removable. Para os dois comportamentos, use dois componentes.');
    }
  }

  #aoSelecionar = (): void => {
    this.selected = !this.selected;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  #aoRemover = (): void => {
    this.dispatchEvent(new Event('tg-remove', { bubbles: true, composed: true }));
  };

  override render(): TemplateResult {
    const rotulo = html`<span part="label" class="rotulo">${this.label}</span>`;
    if (this.removable) {
      return html`<span part="base" class="chip"
        >${rotulo}<button
          part="remove"
          class="remover"
          type="button"
          ?disabled=${this.disabled}
          aria-label=${this.#mensagens.t('chip.remove', this.label)}
          @click=${this.#aoRemover}
        >
          <tg-icon name="xmark" size="sm" aria-hidden="true"></tg-icon></button
      ></span>`;
    }
    if (this.selectable) {
      return html`<button
        part="base"
        class="chip"
        type="button"
        aria-pressed=${this.selected ? 'true' : 'false'}
        ?disabled=${this.disabled}
        @click=${this.#aoSelecionar}
      >
        <span class="marca" aria-hidden="true">${this.selected ? html`<tg-icon name="check" size="sm"></tg-icon>` : nothing}</span>${rotulo}
      </button>`;
    }
    return html`<span part="base" class="chip" aria-disabled=${this.disabled ? 'true' : nothing}>${rotulo}</span>`;
  }
}

registrar('tg-chip', TgChip);

declare global {
  interface HTMLElementTagNameMap {
    'tg-chip': TgChip;
  }
}
