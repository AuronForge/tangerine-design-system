import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { formatarData, formatarNumero } from './formatacao.js';
import { resolverIdioma, type Idioma } from './idioma.js';

/**
 * Controlador reativo do Lit que dá ao componente o idioma ativo (HIST-12). Interno.
 * Lê o `lang` a cada acesso, então vale o do momento da renderização. A observação de mudanças
 * em runtime e a re-renderização são da HIST-14.
 */
export class ControladorDeIdioma implements ReactiveController {
  readonly #host: ReactiveControllerHost & Element;

  constructor(host: ReactiveControllerHost & Element) {
    this.#host = host;
    host.addController(this);
  }

  get idioma(): Idioma {
    return resolverIdioma(this.#host);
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
    // A HIST-14 passa a observar o `lang` do <html> aqui.
  }
}
