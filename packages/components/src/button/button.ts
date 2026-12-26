import { html } from 'lit';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { BotaoBase } from './botao-base.js';
import { estilos } from './button.styles.js';

export type { TgButtonColor, TgButtonSize, TgButtonType, TgButtonVariant } from './botao-base.js';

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
export class TgButton extends BotaoBase {
  static override styles = estilos;

  static override properties = {
    ...BotaoBase.properties,
    label: { reflect: true },
    accessibleLabel: { attribute: 'accessible-label', reflect: true },
  };

  /** Texto do rótulo. O conteúdo do slot padrão tem prioridade. */
  declare label: string;
  /** Nome acessível do botão, para leitores de tela. */
  declare accessibleLabel: string;

  #observador?: MutationObserver;
  #observadorDoSlot?: MutationObserver;
  #avisouNomeVazio = false;
  readonly #avisouAria = new Set<string>();

  constructor() {
    super();
    this.label = '';
    this.accessibleLabel = '';
  }

  protected get nomeAcessivel(): string | undefined {
    return this.accessibleLabel?.trim() || undefined;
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
    return this.renderizarBotao(html`<span part="label"><slot @slotchange=${this.#verificarNome}>${this.label}</slot></span>`);
  }
}

registrar('tg-button', TgButton);

declare global {
  interface HTMLElementTagNameMap {
    'tg-button': TgButton;
  }
}
