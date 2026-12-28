import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoValidavel } from '../campo/campo-validavel.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { TgRadio } from '../radio/radio.js';
import { estilos } from './radio-group.styles.js';

/**
 * Grupo de opções de escolha única do Tangerine. O grupo é o elemento do formulário (`ElementInternals`): envia o `value` do radio marcado
 * e valida o `required`. Os `<tg-radio>` são filhos no light DOM; o grupo trata o teclado do padrão APG (foco itinerante: Tab entra e sai,
 * as quatro setas movem e marcam, Espaço marca) e dispara um `input` e um `change` no próprio host a cada escolha do usuário. A legenda
 * (`label`) é o nome do `radiogroup`.
 *
 * @tag tg-radio-group
 * @slot - Os `<tg-radio>` do grupo.
 * @formValue value
 * @formEvent change
 * @fires input - A cada escolha do usuário (clique, seta ou Espaço), uma vez por ação.
 * @fires change - A cada escolha do usuário, depois do `input`.
 * @csspart label - A legenda do grupo (o nome do `radiogroup`).
 * @csspart group - O contêiner `radiogroup` com as opções.
 * @csspart hint - O texto de ajuda.
 * @csspart error - A mensagem de erro, com o ícone.
 */
export class TgRadioGroup extends CampoValidavel {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { mode: 'open' };
  static override styles = [estilosDoCampo, estilos];

  /** @internal */
  static override properties = {
    ...CampoValidavel.properties,
    value: {},
    orientation: { reflect: true },
  };

  /** O `value` do radio marcado. Atribuir marca o radio correspondente; um valor sem radio desmarca todos e avisa. O atributo é o valor inicial. */
  declare value: string;
  /** Disposição das opções. Só afeta o layout: as quatro setas funcionam nas duas orientações. */
  declare orientation: 'vertical' | 'horizontal';

  #inicial = '';
  #alterado = false;
  #avisouValor = false;

  constructor() {
    super();
    this.value = '';
    this.orientation = 'vertical';
  }

  protected get controle(): null {
    return null;
  }

  // --- Valor, atributo inicial e redefinição ---

  /** O atributo `value` é o valor inicial: vale como valor atual enquanto o usuário não escolheu. */
  override attributeChangedCallback(nome: string, antigo: string | null, novo: string | null): void {
    if (nome === 'value') {
      this.#inicial = novo ?? '';
      if (!this.#alterado) this.value = this.#inicial;
      return;
    }
    super.attributeChangedCallback(nome, antigo, novo);
  }

  #radios(): TgRadio[] {
    return Array.from(this.querySelectorAll<TgRadio>('tg-radio')).filter((r) => r.closest('tg-radio-group') === this);
  }

  /** O valor de partida sem atributo `value`: o radio que tem o atributo `checked`. */
  #valorInicialDosRadios(): string {
    return this.#radios().find((r) => r.marcadoNoAtributo && r.value !== '')?.value ?? '';
  }

  /** O radio marcado e habilitado por si (o `disabled` do grupo não desmarca nada), o que vale para o valor, a validade e o foco. */
  #marcado(): TgRadio | undefined {
    return this.#radios().find((r) => r.checked && !r.disabled);
  }

  protected override aoRedefinir(): void {
    this.#alterado = false;
    this.value = this.#inicial || this.#valorInicialDosRadios();
  }

  protected override aoRestaurar(estado: string): void {
    this.value = estado;
  }

  // --- Sincronia entre o valor do grupo e o `checked` dos radios ---

  /** Chamado pelo radio quando alguém o marca por código: ele vira o valor do grupo, sem evento (a alteração não é do usuário). @internal */
  radioMarcadoPorCodigo(radio: TgRadio): void {
    if (radio.disabled || radio.value === '') {
      radio.checked = false;
      return;
    }
    if (this.value === radio.value) return;
    this.#alterado = true;
    this.value = radio.value;
  }

  #sincronizar(): void {
    const radios = this.#radios();
    if (radios.length === 0) return;
    if (this.value === '' && !this.#alterado) this.value = this.#inicial || this.#valorInicialDosRadios();
    const alvo = this.value === '' ? undefined : radios.find((r) => !r.disabled && r.value === this.value);
    for (const radio of radios) {
      radio.definirDesativadoPeloGrupo(this.desativado);
      radio.checked = radio === alvo;
    }
    if (this.value !== '' && !alvo && emDesenvolvimento && !this.#avisouValor) {
      this.#avisouValor = true;
      avisar(`<tg-radio-group> value="${this.value}" não corresponde a nenhum <tg-radio> habilitado: nenhuma opção fica marcada.`);
    }
    if (alvo) this.#avisouValor = false;
    // Foco itinerante: tabindex 0 só no marcado, ou no primeiro habilitado.
    const habilitados = radios.filter((r) => !r.disabled);
    const entrada = this.desativado ? undefined : (alvo ?? habilitados[0]);
    for (const radio of radios) radio.tabIndex = radio === entrada ? 0 : -1;
  }

  #atualizarFormulario(): void {
    const marcado = this.#marcado();
    this.internals.setFormValue(marcado ? marcado.value : null, this.value);
    this.estado('checked', !!marcado);
  }

  // --- Validade (sem controle nativo: calculada) ---

  protected override calcularValidade(): { flags: ValidityStateFlags; mensagem: string; ancora?: HTMLElement } | null {
    const radios = this.#radios();
    const personalizada = this.mensagemPersonalizada !== '';
    const faltando = this.required && !this.#marcado();
    const ancora = this.#marcado() ?? radios.find((r) => !r.desativado) ?? radios[0];
    return {
      flags: { valueMissing: faltando, customError: personalizada },
      mensagem: personalizada ? this.mensagemPersonalizada : faltando ? this.mensagens.t('field.selectOne') : '',
      ancora,
    };
  }

  // --- Escolha do usuário e teclado ---

  #radioDoEvento(evento: Event): TgRadio | undefined {
    return evento.composedPath().find((n): n is TgRadio => n instanceof TgRadio && n.closest('tg-radio-group') === this);
  }

  /** Marca a opção por ação do usuário: atualiza valor, formulário e validade e dispara um `input` e um `change`, só se algo mudou. */
  #escolher(radio: TgRadio): void {
    if (this.desativado || radio.desativado || radio.value === '') return;
    radio.focus();
    if (radio.checked && this.value === radio.value) return;
    this.#alterado = true;
    this.value = radio.value;
    this.#sincronizar();
    this.#atualizarFormulario();
    this.sincronizarValidade();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.recriarChange();
  }

  #aoClicar = (evento: Event): void => {
    const radio = this.#radioDoEvento(evento);
    if (radio) this.#escolher(radio);
  };

  #aoTeclar = (evento: KeyboardEvent): void => {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
    const radios = this.#radios();
    const habilitados = radios.filter((r) => !r.desativado);
    const atual = this.#radioDoEvento(evento) ?? this.#marcado();
    if (habilitados.length === 0) return;
    if (evento.key === ' ' || evento.key === 'Spacebar') {
      evento.preventDefault();
      if (atual && !atual.checked) this.#escolher(atual);
      return;
    }
    const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    const base = atual && habilitados.includes(atual) ? habilitados.indexOf(atual) : passo > 0 ? -1 : 0;
    const proximo = habilitados[(base + passo + habilitados.length) % habilitados.length];
    if (proximo) this.#escolher(proximo);
  };

  #aoSairDoFoco = (evento: FocusEvent): void => {
    if (evento.relatedTarget instanceof Node && this.contains(evento.relatedTarget)) return;
    this.marcarInteracao();
  };

  /** O foco vai para o radio que a tecla Tab alcançaria: o marcado, ou o primeiro habilitado. */
  override focus(opcoes?: FocusOptions): void {
    const radios = this.#radios();
    (this.#marcado() ?? radios.find((r) => !r.desativado))?.focus(opcoes);
  }

  /** Os radios acompanham o valor do grupo antes de renderizar (sem segunda renderização). */
  protected override willUpdate(_alterados: PropertyValues<this>): void {
    this.#sincronizar();
  }

  override updated(): void {
    this.#atualizarFormulario();
    super.updated();
  }

  override render() {
    const horizontal = this.orientation === 'horizontal';
    return html`<div class="campo">
      <div part="label" id="legenda" class=${this.labelHidden ? 'legenda so-leitor' : 'legenda'}
        >${this.label}${this.rotuloObrigatorio ? html` <span class="obrigatorio">(${this.mensagens.t('field.required')})</span>` : nothing}</div
      >
      <div
        part="group"
        class=${horizontal ? 'grupo horizontal' : 'grupo'}
        role="radiogroup"
        aria-labelledby="legenda"
        aria-required=${ifDefined(this.required ? 'true' : undefined)}
        aria-invalid=${this.comErro ? 'true' : 'false'}
        aria-disabled=${ifDefined(this.desativado ? 'true' : undefined)}
        aria-describedby=${ifDefined(this.idsDeDescricao)}
        @click=${this.#aoClicar}
        @keydown=${this.#aoTeclar}
        @focusout=${this.#aoSairDoFoco}
      >
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      ${this.hint ? html`<div part="hint" id="dica">${this.hint}</div>` : nothing}
      ${this.renderizarErro()}
      ${this.accessibleDescription ? html`<span id="descricao" hidden>${this.accessibleDescription}</span>` : nothing}
    </div>`;
  }
}

registrar('tg-radio-group', TgRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    'tg-radio-group': TgRadioGroup;
  }
}
