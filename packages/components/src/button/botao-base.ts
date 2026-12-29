import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { avisar } from '../registro.js';

export type TgButtonColor = 'primary' | 'secondary' | 'tertiary';
export type TgButtonVariant = 'filled' | 'outlined' | 'text';
export type TgButtonSize = 'sm' | 'md' | 'lg';
export type TgButtonType = 'button' | 'submit' | 'reset';

export const CORES: readonly TgButtonColor[] = ['primary', 'secondary', 'tertiary'];
export const VARIANTES: readonly TgButtonVariant[] = ['filled', 'outlined', 'text'];
export const TAMANHOS: readonly TgButtonSize[] = ['sm', 'md', 'lg'];
export const TIPOS: readonly TgButtonType[] = ['button', 'submit', 'reset'];

/**
 * Base interna dos botões do Tangerine (`tg-button` e `tg-icon-button`): form-associated, `type`, `disabled`, envio e
 * limpeza do formulário por `ElementInternals`, os eixos `color`, `variant` e `size` com validação, e a descrição acessível.
 * Não é um elemento registrado nem faz parte da API pública (não sai de `index.ts`).
 *
 * @internal
 */
export abstract class BotaoBase extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open', delegatesFocus: true };
  /** Participa do formulário só para chegar ao `<form>` dono (`ElementInternals.form`); não envia `name`/`value`. */
  static formAssociated = true;

  static override properties = {
    color: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    type: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    accessibleDescription: { attribute: 'accessible-description', reflect: true },
  };

  /** Cor da ação. */
  declare color: TgButtonColor;
  /** Aparência do botão. */
  declare variant: TgButtonVariant;
  /** Tamanho do botão. */
  declare size: TgButtonSize;
  /** Tipo do botão. O padrão é `button`, para não enviar o formulário por acidente. */
  declare type: TgButtonType;
  /** Desabilita o botão. */
  declare disabled: boolean;
  /** Descrição acessível do botão, anunciada depois do nome. */
  declare accessibleDescription: string;

  protected readonly internals: ElementInternals = this.attachInternals();
  /** Disabled herdado de um `<fieldset disabled>` ancestral (o navegador avisa por `formDisabledCallback`). */
  #desabilitadoPeloFieldset = false;

  protected get desativado(): boolean {
    return this.disabled || this.#desabilitadoPeloFieldset;
  }

  /** @internal */
  formDisabledCallback(desabilitado: boolean): void {
    this.#desabilitadoPeloFieldset = desabilitado;
    this.requestUpdate();
  }

  constructor() {
    super();
    // B7: com `disabled`, o clique não chega a quem ouve no host, mesmo fora do `<button>` interno.
    this.addEventListener(
      'click',
      (evento) => {
        if (this.desativado) {
          evento.stopImmediatePropagation();
          evento.preventDefault();
        }
      },
      true,
    );
    // B6: o `<button>` do shadow não tem formulário dono; o host faz o submit/reset. A decisão vem depois do
    // despacho, para que `preventDefault()` em qualquer ouvinte (host ou ancestral) cancele a ação, como no nativo.
    this.addEventListener('click', (evento) => {
      if (this.desativado) return;
      setTimeout(() => {
        if (evento.defaultPrevented) return;
        const form = this.internals.form;
        // Pelo protótipo: um controle chamado `reset` ou `requestSubmit` no form sombrearia o método.
        if (form && this.type === 'submit') HTMLFormElement.prototype.requestSubmit.call(form);
        else if (form && this.type === 'reset') HTMLFormElement.prototype.reset.call(form);
      }, 0);
    });
    this.color = 'primary';
    this.variant = 'filled';
    this.size = 'md';
    this.type = 'button';
    this.disabled = false;
    this.accessibleDescription = '';
  }

  /** Valor atribuído por propriedade (ou atributo) também passa pela validação do contrato. */
  override willUpdate(): void {
    const tag = `<${this.localName}>`;
    if (!CORES.includes(this.color)) {
      avisar(`${tag} color="${String(this.color)}" é inválido; usando "primary".`);
      this.color = 'primary';
    }
    if (!VARIANTES.includes(this.variant)) {
      avisar(`${tag} variant="${String(this.variant)}" é inválido; usando "${this.variantePadrao}".`);
      this.variant = this.variantePadrao;
    }
    if (!TAMANHOS.includes(this.size)) {
      avisar(`${tag} size="${String(this.size)}" é inválido; usando "md".`);
      this.size = 'md';
    }
    if (!TIPOS.includes(this.type)) {
      avisar(`${tag} type="${String(this.type)}" é inválido; usando "button".`);
      this.type = 'button';
    }
  }

  /** `variant` quando o valor é inválido (e, nos filhos, o padrão de construção). */
  protected get variantePadrao(): TgButtonVariant {
    return 'filled';
  }

  /** Nome acessível passado ao `<button>` interno (`aria-label`); `undefined` deixa o nome vir do conteúdo. */
  protected abstract get nomeAcessivel(): string | undefined;

  /** O `<button>` nativo do shadow, com o conteúdo dado, e a descrição oculta quando houver. */
  protected renderizarBotao(conteudo: TemplateResult): TemplateResult {
    const descricao = this.accessibleDescription;
    return html`<button
        part="base"
        type=${this.type}
        ?disabled=${this.desativado}
        aria-label=${ifDefined(this.nomeAcessivel)}
        aria-describedby=${ifDefined(descricao ? 'descricao' : undefined)}
      >
        ${conteudo}
      </button>
      ${descricao ? html`<span id="descricao" hidden>${descricao}</span>` : nothing}`;
  }
}
