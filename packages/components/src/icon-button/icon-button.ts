import { html } from 'lit';
import '../icon.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { BotaoBase, type TgButtonVariant } from '../button/botao-base.js';
import { estilos } from './icon-button.styles.js';

/**
 * Botão só com ícone. O `label` é o nome acessível (obrigatório); o ícone é decorativo. Não é uma variante do `tg-button`.
 *
 * @tag tg-icon-button
 * @csspart base - O `<button>` nativo interno.
 * @cssprop [--tg-icon-button-radius=var(--tg-button-radius)] - Raio da borda do botão.
 */
export class TgIconButton extends BotaoBase {
  static override styles = estilos;

  static override properties = {
    ...BotaoBase.properties,
    icon: { reflect: true },
    label: { reflect: true },
  };

  /** Nome de um ícone registrado (HIST-28). */
  declare icon: string;
  /** Nome acessível do botão, que não tem texto visível. Obrigatório: sem ele o componente renderiza e avisa em desenvolvimento. */
  declare label: string;

  /**
   * Aparência do botão. Padrão `text` (o `tg-button` usa `filled`).
   * @default 'text'
   */
  declare variant: TgButtonVariant;

  #avisouSemNome = false;
  #avisouAriaNoHost = false;
  #observador?: MutationObserver;

  constructor() {
    super();
    this.variant = 'text';
    this.icon = '';
    this.label = '';
  }

  protected override get variantePadrao(): TgButtonVariant {
    return 'text';
  }

  protected get nomeAcessivel(): string | undefined {
    return this.label?.trim() || undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!emDesenvolvimento) return;
    this.#avisarAriaNoHost();
    this.#observador ??= new MutationObserver(() => this.#avisarAriaNoHost());
    this.#observador.observe(this, { attributes: true, attributeFilter: ['aria-label'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observador?.disconnect();
  }

  /** `aria-label` no host não é repassado ao botão interno: o nome vem de `label`. */
  #avisarAriaNoHost(): void {
    if (this.#avisouAriaNoHost || !this.hasAttribute('aria-label')) return;
    this.#avisouAriaNoHost = true;
    avisar('<tg-icon-button> aria-label no host não é repassado ao botão interno. Use label.');
  }

  override updated(): void {
    if (!emDesenvolvimento) return;
    if (this.nomeAcessivel) {
      this.#avisouSemNome = false;
    } else if (!this.#avisouSemNome) {
      this.#avisouSemNome = true;
      avisar('<tg-icon-button> sem label: o botão não tem texto visível, então o label é o nome acessível. Informe label (ex.: "Fechar").');
    }
  }

  override render() {
    return this.renderizarBotao(html`<tg-icon name=${this.icon ?? ''} size=${this.size} aria-hidden="true"></tg-icon>`);
  }
}

registrar('tg-icon-button', TgIconButton);

declare global {
  interface HTMLElementTagNameMap {
    'tg-icon-button': TgIconButton;
  }
}
