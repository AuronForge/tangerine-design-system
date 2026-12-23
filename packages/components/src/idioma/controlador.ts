import type { ReactiveController, ReactiveControllerHost } from 'lit';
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

  hostConnected(): void {
    // A HIST-14 passa a observar o `lang` do <html> aqui.
  }
}
