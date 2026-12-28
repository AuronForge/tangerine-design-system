import { LitElement, html, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { avisar, registrar } from '../registro.js';
import { ControladorDeIcone } from './controlador.js';
import { estilos } from './icon.styles.js';

export type TgIconSize = 'sm' | 'md' | 'lg';

const TAMANHOS: readonly TgIconSize[] = ['sm', 'md', 'lg'];

/**
 * Ícone do Tangerine, desenhado pelo nome registrado. A cor é a do texto (`currentColor`).
 *
 * @tag tg-icon
 * @csspart svg - O `<svg>` interno.
 * @cssprop [--tg-icon-size-sm=1rem] - Tamanho do ícone `sm`.
 * @cssprop [--tg-icon-size-md=1.5rem] - Tamanho do ícone `md`.
 * @cssprop [--tg-icon-size-lg=2rem] - Tamanho do ícone `lg`.
 */
export class TgIcon extends LitElement {
  static override styles = estilos;

  static override properties = {
    name: { reflect: true },
    label: { reflect: true },
    // Atributo removido volta ao padrão, sem aviso.
    size: { reflect: true, converter: { fromAttribute: (valor: string | null) => valor ?? 'md' } },
  };

  /** Nome do ícone registrado. Sem registro, o ícone fica vazio e avisa em desenvolvimento. */
  declare name: string;
  /** Nome acessível, para ícone com significado próprio. Sem ele, o ícone é decorativo e os leitores de tela o ignoram. */
  declare label: string;
  /** Tamanho do ícone. */
  declare size: TgIconSize;

  readonly #icone = new ControladorDeIcone(this);
  #nomeAvisado: string | undefined;
  /** O `aria-hidden` do host foi posto por este componente (e não pelo produto). */
  #ocultado = false;

  constructor() {
    super();
    this.name = '';
    this.label = '';
    this.size = 'md';
  }

  get #rotulo(): string {
    return (this.label ?? '').trim();
  }

  override willUpdate(): void {
    if (!TAMANHOS.includes(this.size)) {
      avisar(`<tg-icon> size="${String(this.size)}" é inválido; usando "md". Valores aceitos: ${TAMANHOS.join(', ')}.`);
      this.size = 'md';
    }
  }

  override updated(): void {
    if (!this.#rotulo) {
      if (!this.hasAttribute('aria-hidden')) {
        this.setAttribute('aria-hidden', 'true');
        this.#ocultado = true;
      }
    } else if (this.#ocultado) {
      this.removeAttribute('aria-hidden');
      this.#ocultado = false;
    }
  }

  override render() {
    const nome = this.name ?? '';
    const icone = this.#icone.obter(nome);
    if (!icone) {
      if (this.#nomeAvisado !== nome) {
        this.#nomeAvisado = nome;
        avisar(nome ? `<tg-icon> o ícone "${nome}" não está registrado. Importe o módulo do ícone e chame registerIcons.` : '<tg-icon> sem name: informe o nome de um ícone registrado.');
      }
      return nothing;
    }
    this.#nomeAvisado = undefined;
    const rotulo = this.#rotulo || undefined;
    return html`<svg part="svg" viewBox=${icone.viewBox} preserveAspectRatio="xMidYMid meet" role=${ifDefined(rotulo && 'img')} aria-label=${ifDefined(rotulo)}>
      ${icone.paths.map((d) => svg`<path d=${d}></path>`)}
    </svg>`;
  }
}

registrar('tg-icon', TgIcon);

declare global {
  interface HTMLElementTagNameMap {
    'tg-icon': TgIcon;
  }
}
