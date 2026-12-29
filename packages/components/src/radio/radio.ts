import { LitElement, html, type PropertyValues } from 'lit';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './radio.styles.js';

/** O que o `tg-radio` pede ao grupo que o contém (interno; o grupo vive em outro módulo). */
interface GrupoDeRadios extends HTMLElement {
  /** @internal */
  radioMarcadoPorCodigo(radio: TgRadio): void;
}

/**
 * Opção do `tg-radio-group`. Filho no light DOM do grupo: quem participa do formulário, valida e dispara eventos é o grupo. O radio
 * expõe `role="radio"`, `aria-checked` e `aria-disabled` pelo `ElementInternals`, e o foco itinerante (`tabindex`) é do grupo. O texto
 * da opção é o do slot; sem slot, vale o `label`.
 *
 * @tag tg-radio
 * @slot - Texto da opção. Vence o `label`.
 * @csspart control - O círculo desenhado, com o ponto.
 * @csspart label - O texto da opção.
 */
export class TgRadio extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open' };
  static override styles = estilos;

  /** @internal */
  static override properties = {
    value: { reflect: true },
    checked: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    label: { reflect: true },
  };

  /** Valor da opção, enviado pelo grupo quando ela está marcada. Obrigatório. */
  declare value: string;
  /** Opção marcada. O grupo a controla: marcar uma por código desmarca as outras, sem evento. O atributo `checked` é o estado inicial. */
  declare checked: boolean;
  /** Desabilita a opção: as setas a pulam e ela nunca entra no valor do grupo. */
  declare disabled: boolean;
  /** Texto da opção. O slot padrão vence. */
  declare label: string;

  readonly #internals: ElementInternals = this.attachInternals();
  #desativadoPeloGrupo = false;
  #inicial = false;
  #avisou = new Set<string>();

  constructor() {
    super();
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.label = '';
  }

  /**
   * A opção está desabilitada, por ela mesma ou pelo grupo (`disabled` ou `<fieldset disabled>`)?
   * @internal
   */
  get desativado(): boolean {
    return this.disabled || this.#desativadoPeloGrupo;
  }

  /**
   * O grupo avisa que está desabilitado (a opção fica desabilitada sem mudar o próprio `disabled`).
   * @internal
   */
  definirDesativadoPeloGrupo(desativado: boolean): void {
    if (desativado === this.#desativadoPeloGrupo) return;
    this.#desativadoPeloGrupo = desativado;
    this.requestUpdate();
  }

  /** O atributo `checked` é o estado inicial do radio, usado pelo grupo ao montar e ao redefinir o formulário. @internal */
  get marcadoNoAtributo(): boolean {
    return this.#inicial;
  }

  /** O atributo `checked` é só o estado inicial: o grupo decide o estado atual. */
  override attributeChangedCallback(nome: string, antigo: string | null, novo: string | null): void {
    if (nome === 'checked') {
      this.#inicial = novo !== null;
      this.checked = this.#inicial;
      return;
    }
    super.attributeChangedCallback(nome, antigo, novo);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#internals.role = 'radio';
  }

  override updated(alterados: PropertyValues<this>): void {
    this.#internals.ariaChecked = this.checked ? 'true' : 'false';
    this.#internals.ariaDisabled = this.desativado ? 'true' : 'false';
    this.#estado('checked', this.checked);
    this.#estado('desativado', this.desativado);
    if (alterados.has('checked') && this.checked) this.#grupo()?.radioMarcadoPorCodigo(this);
    this.#avisarUso();
  }

  #estado(nome: string, ligado: boolean): void {
    try {
      if (ligado) this.#internals.states.add(nome);
      else this.#internals.states.delete(nome);
    } catch {
      /* sem suporte a :state() */
    }
  }

  #grupo(): GrupoDeRadios | null {
    return this.closest<GrupoDeRadios>('tg-radio-group');
  }

  #avisarUsoUmaVez(chave: string, mensagem: string): void {
    if (this.#avisou.has(chave)) return;
    this.#avisou.add(chave);
    avisar(mensagem);
  }

  #avisarUso(): void {
    if (!emDesenvolvimento) return;
    if (!this.#grupo()) this.#avisarUsoUmaVez('grupo', '<tg-radio> fora de um <tg-radio-group> não participa do formulário nem do teclado. Coloque-o dentro de um grupo.');
    if (this.value === '') this.#avisarUsoUmaVez('value', '<tg-radio> sem value não pode ser marcado. Defina o value de cada opção.');
    const slot = this.shadowRoot?.querySelector('slot');
    const temTexto = (slot?.assignedNodes({ flatten: true }) ?? []).some((n) => (n.textContent ?? '').trim() !== '');
    if (!temTexto && this.label.trim() === '') this.#avisarUsoUmaVez('texto', '<tg-radio> sem texto visível: coloque o texto da opção no slot ou em label.');
  }

  override render() {
    return html`<span class="circulo" part="control" aria-hidden="true"><span class="ponto"></span></span
      ><span class="texto" part="label"><slot>${this.label}</slot></span>`;
  }
}

registrar('tg-radio', TgRadio);

declare global {
  interface HTMLElementTagNameMap {
    'tg-radio': TgRadio;
  }
}
