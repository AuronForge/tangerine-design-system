import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../icon.js';
import { ControladorDeMensagens } from '../mensagens/controlador.js';
import { avisar, registrar } from '../registro.js';
import { estilos } from './link.styles.js';

// Esquemas aceitos no `href` (a mesma lista do changelog do site): web, e-mail e telefone. Relativos e âncoras também passam.
const ESQUEMAS_PERMITIDOS = ['http:', 'https:', 'mailto:', 'tel:'];

/** O `href` é seguro para o `<a>`? Esquema fora da lista (javascript:, data:, vbscript:...) é recusado. */
export function hrefPermitido(href: string): boolean {
  // O navegador ignora espaços e caracteres de controle no início do esquema; a análise faz o mesmo antes de olhar.
  const limpo = [...href].filter((c) => c.charCodeAt(0) > 32).join('');
  const esquema = /^([a-zA-Z][a-zA-Z0-9+.-]*:)/.exec(limpo)?.[1]?.toLowerCase();
  return esquema === undefined || ESQUEMAS_PERMITIDOS.includes(esquema);
}

/** `rel` do `<a>`: o do produto, mais `noopener` (e `noreferrer`, se o produto não informou `rel`) quando abre em nova aba. */
export function relDoLink(rel: string, target: string): string | undefined {
  const tokens = rel.split(/\s+/).filter(Boolean);
  if (target.toLowerCase() === '_blank') {
    const acrescentar = tokens.length === 0 ? ['noopener', 'noreferrer'] : ['noopener'];
    for (const token of acrescentar) if (!tokens.some((t) => t.toLowerCase() === token)) tokens.push(token);
  }
  return tokens.length ? tokens.join(' ') : undefined;
}

/**
 * Link do Tangerine: um `<a href>` nativo, com o texto no light DOM por slot. Sem `href` (ou com esquema recusado), vira texto simples.
 *
 * @tag tg-link
 * @slot - Texto do link.
 * @csspart link - O `<a>` nativo interno.
 */
export class TgLink extends LitElement {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, mode: 'open', delegatesFocus: true };
  static override styles = estilos;

  static override properties = {
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    download: { reflect: true },
  };

  /** Destino do link. Sem valor, não há `<a>` e o texto sai como texto simples, com aviso em desenvolvimento. */
  declare href: string;
  /** Onde abrir (`_blank` para nova aba). Repassado ao `<a>`. */
  declare target: string;
  /** Relação com o destino. Com `target="_blank"`, o componente acrescenta `noopener` sem apagar o que o produto passou. */
  declare rel: string;
  /** Nome do arquivo a baixar. Repassado ao `<a>`. */
  declare download: string | undefined;

  readonly #mensagens = new ControladorDeMensagens(this);
  #avisado: string | undefined;

  constructor() {
    super();
    this.href = '';
    this.target = '';
    this.rel = '';
  }

  override render(): TemplateResult {
    const href = (this.href ?? '').trim();
    if (!href || !hrefPermitido(href)) {
      const motivo = href ? `o esquema de href="${href}" não é permitido (aceitos: ${ESQUEMAS_PERMITIDOS.join(' ')}, relativos e âncoras)` : 'sem href';
      if (this.#avisado !== motivo) {
        this.#avisado = motivo;
        avisar(`<tg-link> ${motivo}: o texto sai sem papel de link.`);
      }
      return html`<slot></slot>`;
    }
    this.#avisado = undefined;
    const alvo = this.target ?? '';
    const novaAba = alvo.toLowerCase() === '_blank';
    return html`<a
      part="link"
      href=${href}
      target=${ifDefined(alvo || undefined)}
      rel=${ifDefined(relDoLink(this.rel ?? '', alvo))}
      download=${ifDefined(this.download ?? undefined)}
      ><slot></slot>${
        novaAba
          ? html`<tg-icon name="arrow-up-right-from-square" size="sm" aria-hidden="true"></tg-icon
              ><span class="so-leitor">, ${this.#mensagens.t('link.newTab')}</span>`
          : nothing
      }</a
    >`;
  }
}

registrar('tg-link', TgLink);

declare global {
  interface HTMLElementTagNameMap {
    'tg-link': TgLink;
  }
}
