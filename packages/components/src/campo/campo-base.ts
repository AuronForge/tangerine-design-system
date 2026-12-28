import { LitElement, html, nothing, type TemplateResult } from 'lit';
import '../icon.js';
import { ControladorDeMensagens } from '../mensagens/controlador.js';
import { avisar, emDesenvolvimento } from '../registro.js';

/**
 * Base interna dos campos do Tangerine: form-associated com `ElementInternals`, rótulo, dica e descrição dentro do shadow, o foco
 * delegado, o `change` recriado no host e a API de validação nativa no host. Não tem `required`, `invalid` nem erro: esses vêm de
 * `CampoValidavel` (Text Input, Checkbox, Radio Group); o Switch herda direto daqui (P1 do plano da HIST-33). Não é um elemento
 * registrado nem faz parte da API pública (não sai de `index.ts`).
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
    accessibleDescription: { attribute: 'accessible-description', reflect: true },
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
  /** Descrição acessível extra, anunciada depois da dica e do erro. */
  declare accessibleDescription: string;
  /** Desabilita o campo. */
  declare disabled: boolean;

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
    this.accessibleDescription = '';
    this.disabled = false;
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
    this.aoRedefinir();
  }

  /** @internal */
  formStateRestoreCallback(estado: unknown): void {
    if (typeof estado === 'string') this.aoRestaurar(estado);
  }

  // --- Ganchos dos campos concretos ---

  /** Volta ao estado inicial (`formResetCallback`). */
  protected aoRedefinir(): void {
    /* gancho: os campos concretos o implementam */
  }
  /** Restaura o valor guardado pelo navegador. */
  protected aoRestaurar(estado: string): void {
    void estado; /* gancho: os campos concretos o implementam */
  }

  /** A mensagem de `setCustomValidity` (vazia quando não há erro personalizado). */
  protected get mensagemPersonalizada(): string {
    return this.#mensagemPersonalizada;
  }

  /** Recalcula a validade do host. Sem regras de validação, não faz nada; `CampoValidavel` o implementa. */
  protected sincronizarValidade(): void {
    /* gancho: só CampoValidavel valida */
  }

  /** Liga ou desliga um estado CSS (`:state(nome)`). */
  protected estado(nome: string, ligado: boolean): void {
    // `CustomStateSet` chega com Chrome 125, Firefox 126 e Safari 17.4 (DD-37); antes disso, o campo só perde o estado CSS.
    try {
      const estados = this.internals.states;
      if (ligado) estados.add(nome);
      else estados.delete(nome);
    } catch {
      /* sem suporte a :state() */
    }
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
    if (emDesenvolvimento && !this.#avisouRotulo && (this.label ?? '').trim() === '') {
      this.#avisouRotulo = true;
      avisar(`<${this.localName}> sem label: o rótulo visível é obrigatório (WCAG 3.3.2). O placeholder não o substitui.`);
    }
  }

  // --- Renderização ---

  /** Texto do erro mostrado abaixo do campo. Sem validação, vazio; `CampoValidavel` o define. */
  protected get textoDoErro(): string {
    return '';
  }

  /** O rótulo mostra o texto "obrigatório"? Só `CampoValidavel` liga. */
  protected get rotuloObrigatorio(): boolean {
    return false;
  }

  /** Bloco do erro (ícone e texto). Sem validação, nada; `CampoValidavel` o sobrescreve. */
  protected renderizarErro(): TemplateResult | typeof nothing {
    return nothing;
  }

  /** Ids que o controle interno liga em `aria-describedby`: dica, erro e descrição, nessa ordem. */
  protected get idsDeDescricao(): string | undefined {
    const ids = [this.hint ? 'dica' : '', this.textoDoErro ? 'erro' : '', this.accessibleDescription ? 'descricao' : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : undefined;
  }

  /**
   * Rótulo, controle, dica, erro e descrição, no mesmo shadow root (ADR-0009). Com `rotuloAoLado`, o controle e o rótulo ficam na
   * mesma linha e o rótulo inteiro é área de clique (Checkbox e Switch).
   */
  protected renderizarCampo(controle: TemplateResult, opcoes: { rotuloAoLado?: boolean } = {}): TemplateResult {
    const rotulo = html`<label part="label" for="controle" class=${this.labelHidden ? 'so-leitor' : ''}
      >${this.label}${this.rotuloObrigatorio ? html` <span class="obrigatorio">(${this.mensagens.t('field.required')})</span>` : nothing}</label
    >`;
    return html`<div class=${opcoes.rotuloAoLado ? 'campo campo-ao-lado' : 'campo'}>
      ${opcoes.rotuloAoLado ? html`<div class="linha">${controle}${rotulo}</div>` : html`${rotulo}${controle}`}
      ${this.hint ? html`<div part="hint" id="dica">${this.hint}</div>` : nothing}
      ${this.renderizarErro()}
      ${this.accessibleDescription ? html`<span id="descricao" hidden>${this.accessibleDescription}</span>` : nothing}
    </div>`;
  }
}
