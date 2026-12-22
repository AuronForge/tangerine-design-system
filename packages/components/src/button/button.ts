import { LitElement, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { avisar, registrar } from '../registro.js';
import { estilos } from './button.styles.js';

export type TgButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type TgButtonSize = 'sm' | 'md' | 'lg';
export type TgButtonType = 'button' | 'submit' | 'reset';

const VARIANTES: readonly TgButtonVariant[] = ['primary', 'secondary', 'tertiary'];
const TAMANHOS: readonly TgButtonSize[] = ['sm', 'md', 'lg'];
const TIPOS: readonly TgButtonType[] = ['button', 'submit', 'reset'];

/** Valor inválido cai no padrão e avisa (só em desenvolvimento). */
function converter<T extends string>(nome: string, validos: readonly T[], padrao: T) {
  return {
    fromAttribute(valor: string | null): T {
      if (valor === null) return padrao;
      if ((validos as readonly string[]).includes(valor)) return valor as T;
      avisar(`<tg-button> ${nome}="${valor}" é inválido; usando "${padrao}". Valores aceitos: ${validos.join(', ')}.`);
      return padrao;
    },
  };
}

/**
 * Botão do Tangerine.
 *
 * @tag tg-button
 * @slot - Rótulo do botão (texto ou marcação inline). Vence a propriedade `label`.
 * @csspart base - O `<button>` nativo interno.
 * @csspart label - O `<span>` que envolve o rótulo.
 */
export class TgButton extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open', delegatesFocus: true };
  static override styles = estilos;

  static override properties = {
    variant: { reflect: true, converter: converter('variant', VARIANTES, 'primary') },
    size: { reflect: true, converter: converter('size', TAMANHOS, 'md') },
    type: { reflect: true, converter: converter('type', TIPOS, 'button') },
    disabled: { type: Boolean, reflect: true },
    label: { reflect: true },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
    accessibleDescription: { attribute: 'accessible-description', reflect: true },
  };

  /** Estilo visual do botão. */
  declare variant: TgButtonVariant;
  /** Tamanho do botão. */
  declare size: TgButtonSize;
  /** Tipo do botão. O padrão é `button` (no HTML nativo seria `submit`), para não enviar formulário por acidente. */
  declare type: TgButtonType;
  /** Desabilita o botão. */
  declare disabled: boolean;
  /** Texto do rótulo; o conteúdo do slot padrão vence quando existir. */
  declare label: string;
  /** Nome acessível do botão interno; quando preenchido, substitui o nome vindo do slot ou do `label`. */
  declare accessibleLabel: string;
  /** Descrição acessível do botão interno. */
  declare accessibleDescription: string;

  constructor() {
    super();
    this.variant = 'primary';
    this.size = 'md';
    this.type = 'button';
    this.disabled = false;
    this.label = '';
    this.accessibleLabel = '';
    this.accessibleDescription = '';
  }

  /** Valor atribuído por propriedade também passa pela validação do contrato. */
  override willUpdate(): void {
    if (!VARIANTES.includes(this.variant)) {
      avisar(`<tg-button> variant="${String(this.variant)}" é inválido; usando "primary".`);
      this.variant = 'primary';
    }
    if (!TAMANHOS.includes(this.size)) {
      avisar(`<tg-button> size="${String(this.size)}" é inválido; usando "md".`);
      this.size = 'md';
    }
    if (!TIPOS.includes(this.type)) {
      avisar(`<tg-button> type="${String(this.type)}" é inválido; usando "button".`);
      this.type = 'button';
    }
  }

  override render() {
    const descricao = this.accessibleDescription;
    return html`<button
        part="base"
        type=${this.type}
        ?disabled=${this.disabled}
        aria-label=${ifDefined(this.accessibleLabel || undefined)}
        aria-describedby=${ifDefined(descricao ? 'descricao' : undefined)}
      >
        <span part="label"><slot>${this.label}</slot></span>
      </button>
      ${descricao ? html`<span id="descricao" class="sr-only">${descricao}</span>` : nothing}`;
  }
}

registrar('tg-button', TgButton);

declare global {
  interface HTMLElementTagNameMap {
    'tg-button': TgButton;
  }
}
