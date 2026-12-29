import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { formatarData, formatarNumero } from './formatacao.js';
import { resolverIdioma, type Idioma } from './idioma.js';

type Ouvinte = () => void;

/** Um observador do atributo `lang` por `<html>`, compartilhado por todos os componentes daquele documento. */
const observacoes = new Map<Element, { observador: MutationObserver; ouvintes: Set<Ouvinte> }>();

function observarLangDoHtml(html: Element, ouvinte: Ouvinte): () => void {
  let observacao = observacoes.get(html);
  if (!observacao) {
    const ouvintes = new Set<Ouvinte>();
    const observador = new MutationObserver(() => [...ouvintes].forEach((o) => o()));
    observador.observe(html, { attributes: true, attributeFilter: ['lang'] });
    observacao = { observador, ouvintes };
    observacoes.set(html, observacao);
  }
  const atual = observacao;
  atual.ouvintes.add(ouvinte);
  return () => {
    atual.ouvintes.delete(ouvinte);
    if (atual.ouvintes.size === 0) {
      atual.observador.disconnect();
      observacoes.delete(html);
    }
  };
}

/**
 * Controlador reativo do Lit que dá ao componente o idioma ativo (HIST-12) e o re-renderiza quando o
 * `lang` do `<html>` muda em runtime (HIST-14). Interno.
 * O `lang` é lido a cada acesso, então vale o do momento da renderização. Mudança de `lang` em ancestral
 * intermediário não é observada e vale na próxima renderização (limitação registrada em arquitetura/11).
 */
export class ControladorDeIdioma implements ReactiveController {
  readonly #host: ReactiveControllerHost & Element;
  /** O último idioma resolvido: o `hostConnected` e o observador do `lang` o comparam com o atual e só pedem nova renderização se mudou (pt-BR → pt-PT não muda nada). */
  #ultimo: Idioma | undefined;
  #cancelar: (() => void) | undefined;

  constructor(host: ReactiveControllerHost & Element) {
    this.#host = host;
    host.addController(this);
  }

  get idioma(): Idioma {
    this.#ultimo = resolverIdioma(this.#host);
    return this.#ultimo;
  }

  /** Número no formato do idioma ativo (HIST-15). */
  numero(valor: number, opcoes?: Intl.NumberFormatOptions): string {
    return formatarNumero(this.idioma, valor, opcoes);
  }

  /** Data no formato do idioma ativo (HIST-15). */
  data(valor: Date | number, opcoes?: Intl.DateTimeFormatOptions): string {
    return formatarData(this.idioma, valor, opcoes);
  }

  hostConnected(): void {
    this.#cancelar = observarLangDoHtml(this.#host.ownerDocument.documentElement, () => {
      // Só renderiza de novo se o idioma resolvido mudou (pt-BR → pt-PT, por exemplo, não muda nada).
      if (resolverIdioma(this.#host) !== this.#ultimo) this.#host.requestUpdate();
    });
    // O `lang` pode ter mudado enquanto o componente estava desconectado.
    if (this.#ultimo !== undefined && resolverIdioma(this.#host) !== this.#ultimo) this.#host.requestUpdate();
  }

  hostDisconnected(): void {
    this.#cancelar?.();
    this.#cancelar = undefined;
  }
}
