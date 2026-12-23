import { LitElement, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './button.styles.js';

export type TgButtonColor = 'primary' | 'secondary' | 'tertiary';
export type TgButtonVariant = 'filled' | 'outlined' | 'text';
export type TgButtonSize = 'sm' | 'md' | 'lg';
export type TgButtonType = 'button' | 'submit' | 'reset';

const CORES: readonly TgButtonColor[] = ['primary', 'secondary', 'tertiary'];
const VARIANTES: readonly TgButtonVariant[] = ['filled', 'outlined', 'text'];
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
 * @slot - Rótulo do botão (texto ou marcação inline).
 * @csspart base - O `<button>` nativo interno.
 * @csspart label - O `<span>` que envolve o rótulo.
 * @cssprop [--tg-button-radius=var(--tg-radius-md)] - Raio da borda do botão.
 * @cssprop [--tg-button-font-weight=var(--tg-font-weight-medium)] - Peso da fonte do rótulo.
 */
export class TgButton extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open', delegatesFocus: true };
  static override styles = estilos;
  /** Participa do formulário só para chegar ao `<form>` dono (`ElementInternals.form`); não envia `name`/`value`. */
  static formAssociated = true;
  /** Disabled herdado de um `<fieldset disabled>` ancestral (o navegador avisa por `formDisabledCallback`). */
  #desabilitadoPeloFieldset = false;
  get #desativado(): boolean {
    return this.disabled || this.#desabilitadoPeloFieldset;
  }
  /** @internal */
  formDisabledCallback(desabilitado: boolean): void {
    this.#desabilitadoPeloFieldset = desabilitado;
    this.requestUpdate();
  }

  static override properties = {
    color: { reflect: true, converter: converter('color', CORES, 'primary') },
    variant: { reflect: true, converter: converter('variant', VARIANTES, 'filled') },
    size: { reflect: true, converter: converter('size', TAMANHOS, 'md') },
    type: { reflect: true, converter: converter('type', TIPOS, 'button') },
    disabled: { type: Boolean, reflect: true },
    label: { reflect: true },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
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
  /** Texto do rótulo. O conteúdo do slot padrão tem prioridade. */
  declare label: string;
  /** Nome acessível do botão, para leitores de tela. */
  declare accessibleLabel: string;
  /** Descrição acessível do botão, anunciada depois do nome. */
  declare accessibleDescription: string;

  readonly #internals: ElementInternals = this.attachInternals();
  #observador?: MutationObserver;
  #observadorDoSlot?: MutationObserver;
  #avisouNomeVazio = false;
  readonly #avisouAria = new Set<string>();

  constructor() {
    super();
    // B7: com `disabled`, o clique não chega a quem ouve no host, mesmo fora do `<button>` interno.
    this.addEventListener(
      'click',
      (evento) => {
        if (this.#desativado) {
          evento.stopImmediatePropagation();
          evento.preventDefault();
        }
      },
      true,
    );
    // B6: o `<button>` do shadow não tem formulário dono; o host faz o submit/reset. A decisão vem depois do
    // despacho, para que `preventDefault()` em qualquer ouvinte (host ou ancestral) cancele a ação, como no nativo.
    this.addEventListener('click', (evento) => {
      if (this.#desativado) return;
      setTimeout(() => {
        if (evento.defaultPrevented) return;
        const form = this.#internals.form;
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
    this.label = '';
    this.accessibleLabel = '';
    this.accessibleDescription = '';
  }

  /** Valor atribuído por propriedade também passa pela validação do contrato. */
  override willUpdate(): void {
    if (!CORES.includes(this.color)) {
      avisar(`<tg-button> color="${String(this.color)}" é inválido; usando "primary".`);
      this.color = 'primary';
    }
    if (!VARIANTES.includes(this.variant)) {
      avisar(`<tg-button> variant="${String(this.variant)}" é inválido; usando "filled".`);
      this.variant = 'filled';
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

  override connectedCallback(): void {
    super.connectedCallback();
    if (!emDesenvolvimento) return;
    this.#avisarAriaNoHost();
    this.#observador ??= new MutationObserver(() => this.#avisarAriaNoHost());
    this.#observador.observe(this, { attributes: true, attributeFilter: ['aria-label', 'aria-describedby'] });
    // Mudanças dentro do conteúdo atribuído ao slot não disparam `slotchange`: observa texto e atributos de nome.
    this.#observadorDoSlot ??= new MutationObserver(() => this.#verificarNome());
    this.#observadorDoSlot.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'alt', 'aria-hidden'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observador?.disconnect();
    this.#observadorDoSlot?.disconnect();
  }

  /** B8b: `aria-label` e `aria-describedby` no host não são repassados; avisa uma vez por atributo. */
  #avisarAriaNoHost(): void {
    const alvo: Record<string, string> = { 'aria-label': 'accessibleLabel', 'aria-describedby': 'accessibleDescription' };
    for (const [atributo, propriedade] of Object.entries(alvo)) {
      if (!this.hasAttribute(atributo) || this.#avisouAria.has(atributo)) continue;
      this.#avisouAria.add(atributo);
      avisar(`<tg-button> ${atributo} no host não é repassado ao botão interno. Use ${propriedade} (atributo ${propriedade === 'accessibleLabel' ? 'accessible-label' : 'accessible-description'}).`);
    }
  }

  override updated(): void {
    this.#verificarNome();
  }

  /** B8c: avisa (só em desenvolvimento) quando o nome acessível calculado está vazio. */
  #verificarNome = (): void => {
    if (!emDesenvolvimento) return;
    const slot = this.shadowRoot?.querySelector('slot');
    const nos = slot?.assignedNodes({ flatten: true }) ?? [];
    // Texto e rótulos alcançáveis pela árvore de acessibilidade: subárvores com aria-hidden="true" são ignoradas.
    const comNome = (no: Node): boolean => {
      if (no.nodeType === Node.TEXT_NODE) return (no.textContent ?? '').trim() !== '';
      if (!(no instanceof Element)) return false;
      if (no.closest('[aria-hidden="true"]')) return false;
      if ((no.getAttribute('aria-label') ?? no.getAttribute('alt') ?? '').trim() !== '') return true;
      return [...no.childNodes].some((filho) => (filho instanceof Element && filho.getAttribute('aria-hidden') === 'true' ? false : comNome(filho)));
    };
    const temNome = (this.accessibleLabel ?? '').trim() !== '' || (nos.length > 0 ? nos.some(comNome) : (this.label ?? '').trim() !== '');
    if (temNome) {
      this.#avisouNomeVazio = false;
    } else if (!this.#avisouNomeVazio) {
      this.#avisouNomeVazio = true;
      avisar('<tg-button> sem nome acessível: informe texto no slot, label ou accessibleLabel (botão só com ícone precisa de accessibleLabel).');
    }
  };

  override render() {
    const descricao = this.accessibleDescription;
    return html`<button
        part="base"
        type=${this.type}
        ?disabled=${this.#desativado}
        aria-label=${ifDefined(this.accessibleLabel?.trim() || undefined)}
        aria-describedby=${ifDefined(descricao ? 'descricao' : undefined)}
      >
        <span part="label"><slot @slotchange=${this.#verificarNome}>${this.label}</slot></span>
      </button>
      ${descricao ? html`<span id="descricao" hidden>${descricao}</span>` : nothing}`;
  }
}

registrar('tg-button', TgButton);

declare global {
  interface HTMLElementTagNameMap {
    'tg-button': TgButton;
  }
}
