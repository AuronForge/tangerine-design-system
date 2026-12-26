import { LitElement, html, nothing, type TemplateResult } from 'lit';
import '../icon.js';
import { ControladorDeMensagens } from '../mensagens/controlador.js';
import { avisar, emDesenvolvimento } from '../registro.js';

/**
 * Base interna dos campos do Tangerine (`tg-text-input` e, nas HIST-33 a 35, Checkbox, Radio Group e Switch): form-associated
 * com `ElementInternals`, rótulo, dica, erro e descrição dentro do shadow, os estados CSS `invalid` e `user-invalid`, o foco
 * delegado, o `change` recriado no host e a API de validação nativa. Não é um elemento registrado nem faz parte da API pública
 * (não sai de `index.ts`). Reúne só o que o Text Input usa hoje (T1 do plano da HIST-32).
 *
 * @internal
 */
export abstract class CampoBase extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open', delegatesFocus: true };
  static formAssociated = true;

  static override properties = {
    name: { reflect: true },
    label: { reflect: true },
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    hint: { reflect: true },
    errorMessage: { attribute: 'error-message', reflect: true },
    accessibleDescription: { attribute: 'accessible-description', reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Nome do campo no formulário. */
  declare name: string;
  /** Rótulo visível do campo. Obrigatório. */
  declare label: string;
  /** Oculta o rótulo só visualmente (continua no nome acessível). Só para busca com ícone e seleção de linha de tabela. */
  declare labelHidden: boolean;
  /** Texto de ajuda abaixo do campo. */
  declare hint: string;
  /** Mensagem de erro do produto, mostrada no estado de erro. Sem ela, vale a mensagem nativa de validação. */
  declare errorMessage: string;
  /** Descrição acessível extra, anunciada depois da dica e do erro. */
  declare accessibleDescription: string;
  /** Força o estado de erro. */
  declare invalid: boolean;
  /** Campo obrigatório. */
  declare required: boolean;
  /** Desabilita o campo. */
  declare disabled: boolean;

  // Estado interno (fora da API pública): pede nova renderização quando a interação ou a validade mudam.
  #interagiu = false;
  #validade = true;

  protected get _interagiu(): boolean {
    return this.#interagiu;
  }
  protected set _interagiu(valor: boolean) {
    if (valor === this.#interagiu) return;
    this.#interagiu = valor;
    this.requestUpdate();
  }
  protected get _validade(): boolean {
    return this.#validade;
  }
  protected set _validade(valor: boolean) {
    if (valor === this.#validade) return;
    this.#validade = valor;
    this.requestUpdate();
  }

  protected readonly internals: ElementInternals = this.attachInternals();
  protected readonly mensagens = new ControladorDeMensagens(this);
  /** Disabled herdado de um `<fieldset disabled>` ancestral (o navegador avisa por `formDisabledCallback`). */
  #desabilitadoPeloFieldset = false;
  #mensagemPersonalizada = '';
  #avisouRotulo = false;
  #observadorDeAria?: MutationObserver;
  readonly #avisouAria = new Set<string>();

  constructor() {
    super();
    this.name = '';
    this.label = '';
    this.labelHidden = false;
    this.hint = '';
    this.errorMessage = '';
    this.accessibleDescription = '';
    this.invalid = false;
    this.required = false;
    this.disabled = false;
    // O navegador dispara `invalid` no host na tentativa de envio de um formulário com campo inválido.
    this.addEventListener('invalid', () => {
      this._interagiu = true;
    });
  }

  protected get desativado(): boolean {
    return this.disabled || this.#desabilitadoPeloFieldset;
  }

  // --- API de formulário e de validação nativa no host (contrato 1.2) ---

  get form(): HTMLFormElement | null {
    return this.internals.form;
  }
  get labels(): NodeListOf<HTMLLabelElement> {
    return this.internals.labels as NodeListOf<HTMLLabelElement>;
  }
  get validity(): ValidityState {
    return this.internals.validity;
  }
  get validationMessage(): string {
    return this.internals.validationMessage;
  }
  get willValidate(): boolean {
    return this.internals.willValidate;
  }
  checkValidity(): boolean {
    return this.internals.checkValidity();
  }
  reportValidity(): boolean {
    return this.internals.reportValidity();
  }
  /** Define uma mensagem de erro personalizada; texto vazio limpa o erro, como no nativo. */
  setCustomValidity(mensagem: string): void {
    this.#mensagemPersonalizada = String(mensagem ?? '');
    this.sincronizarValidade();
  }

  // --- Callbacks de formulário ---

  /** @internal */
  formDisabledCallback(desabilitado: boolean): void {
    this.#desabilitadoPeloFieldset = desabilitado;
    this.requestUpdate();
  }

  /** @internal */
  formResetCallback(): void {
    this._interagiu = false;
    this.aoRedefinir();
  }

  /** @internal */
  formStateRestoreCallback(estado: unknown): void {
    if (typeof estado === 'string') this.aoRestaurar(estado);
  }

  // --- Ganchos dos campos concretos ---

  /** O controle nativo interno que dá a validade ao campo. */
  protected abstract get controle(): (HTMLElement & { validity: ValidityState; validationMessage: string }) | null;
  /** Volta ao estado inicial (`formResetCallback`). */
  protected abstract aoRedefinir(): void;
  /** Restaura o valor guardado pelo navegador. */
  protected abstract aoRestaurar(estado: string): void;

  /**
   * Copia a validade do controle interno para o host (`internals.setValidity`), com o controle como âncora do balão nativo,
   * e liga ou desliga o estado CSS `invalid`. A mensagem de `setCustomValidity` entra como `customError`.
   */
  protected sincronizarValidade(): void {
    const controle = this.controle;
    if (!controle) return;
    const v = controle.validity;
    const personalizada = this.#mensagemPersonalizada !== '';
    const flags: ValidityStateFlags = {
      valueMissing: v.valueMissing,
      typeMismatch: v.typeMismatch,
      patternMismatch: v.patternMismatch,
      tooLong: v.tooLong,
      tooShort: v.tooShort,
      rangeUnderflow: v.rangeUnderflow,
      rangeOverflow: v.rangeOverflow,
      stepMismatch: v.stepMismatch,
      badInput: v.badInput,
      customError: personalizada,
    };
    const invalido = Object.values(flags).some(Boolean);
    if (invalido) this.internals.setValidity(flags, personalizada ? this.#mensagemPersonalizada : controle.validationMessage, controle);
    else this.internals.setValidity({});
    this.#estado('invalid', invalido);
    this.#estado('user-invalid', invalido && this._interagiu);
    this._validade = !invalido;
  }

  #estado(nome: string, ligado: boolean): void {
    // `CustomStateSet` chega com Chrome 125, Firefox 126 e Safari 17.4 (DD-37); antes disso, o campo só perde o estado CSS.
    try {
      const estados = this.internals.states;
      if (ligado) estados.add(nome);
      else estados.delete(nome);
    } catch {
      /* sem suporte a :state() */
    }
  }

  /** O campo mostra o estado de erro? `invalid` força; a regra nativa só vale depois de interação ou tentativa de envio. */
  protected get comErro(): boolean {
    return this.invalid || (!this._validade && this._interagiu);
  }

  /** Marca que houve interação (saída do campo, confirmação ou envio) e atualiza o estado `user-invalid`. */
  protected marcarInteracao(): void {
    this._interagiu = true;
  }

  /** O `change` do controle interno não atravessa o shadow: o host dispara o seu (contrato 1.4, T5). O `input` nativo chega sozinho. */
  protected recriarChange(): void {
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // --- Ciclo de vida ---

  override connectedCallback(): void {
    super.connectedCallback();
    if (!emDesenvolvimento) return;
    this.#avisarAriaNoHost();
    this.#observadorDeAria ??= new MutationObserver(() => this.#avisarAriaNoHost());
    this.#observadorDeAria.observe(this, { attributes: true, attributeFilter: ['aria-label', 'aria-describedby'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observadorDeAria?.disconnect();
  }

  /** `aria-label` e `aria-describedby` no host não são repassados; avisa uma vez por atributo. */
  #avisarAriaNoHost(): void {
    const alvo: Record<string, string> = { 'aria-label': 'label', 'aria-describedby': 'hint ou accessibleDescription' };
    for (const [atributo, propriedade] of Object.entries(alvo)) {
      if (!this.hasAttribute(atributo) || this.#avisouAria.has(atributo)) continue;
      this.#avisouAria.add(atributo);
      avisar(`<${this.localName}> ${atributo} no host não é repassado ao campo interno. Use ${propriedade}.`);
    }
  }

  override updated(): void {
    this.sincronizarValidade();
    if (emDesenvolvimento && !this.#avisouRotulo && (this.label ?? '').trim() === '') {
      this.#avisouRotulo = true;
      avisar(`<${this.localName}> sem label: o rótulo visível é obrigatório (WCAG 3.3.2). O placeholder não o substitui.`);
    }
  }

  // --- Renderização ---

  /** Ids que o controle interno liga em `aria-describedby`: dica, erro e descrição, nessa ordem. */
  protected get idsDeDescricao(): string | undefined {
    const ids = [this.hint ? 'dica' : '', this.#textoDoErro ? 'erro' : '', this.accessibleDescription ? 'descricao' : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : undefined;
  }

  get #textoDoErro(): string {
    if (!this.comErro) return '';
    return this.errorMessage || this.internals.validationMessage;
  }

  /** Rótulo, controle, dica, erro e descrição, no mesmo shadow root (ADR-0009). */
  protected renderizarCampo(controle: TemplateResult): TemplateResult {
    const erro = this.#textoDoErro;
    return html`<div class="campo">
      <label part="label" for="controle" class=${this.labelHidden ? 'so-leitor' : ''}
        >${this.label}${this.required ? html` <span class="obrigatorio">(${this.mensagens.t('field.required')})</span>` : nothing}</label
      >
      ${controle}
      ${this.hint ? html`<div part="hint" id="dica">${this.hint}</div>` : nothing}
      ${erro
        ? html`<div part="error" id="erro"><tg-icon name="circle-exclamation" size="sm" aria-hidden="true"></tg-icon><span>${erro}</span></div>`
        : nothing}
      ${this.accessibleDescription ? html`<span id="descricao" hidden>${this.accessibleDescription}</span>` : nothing}
    </div>`;
  }
}
