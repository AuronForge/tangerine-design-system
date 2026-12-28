import type { TangerineIcon } from '@auronforge/tangerine-icons';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { aoRegistrarIcone, obterIcone } from './registro-de-icones.js';

/** Dá ao componente o desenho do ícone pelo nome e o re-renderiza quando um nome que faltava é registrado depois. Interno. */
export class ControladorDeIcone implements ReactiveController {
  readonly #host: ReactiveControllerHost;
  #conectado = false;
  /** Nome pedido na última renderização e que ainda não estava registrado. */
  #faltando: string | undefined;
  #cancelar: (() => void) | undefined;

  constructor(host: ReactiveControllerHost) {
    this.#host = host;
    host.addController(this);
  }

  obter(nome: string): TangerineIcon | undefined {
    const icone = obterIcone(nome);
    this.#faltando = icone ? undefined : nome;
    this.#esperar();
    return icone;
  }

  hostConnected(): void {
    this.#conectado = true;
    // O nome pode ter sido registrado enquanto o componente estava desconectado.
    if (this.#faltando !== undefined && obterIcone(this.#faltando)) this.#host.requestUpdate();
    else this.#esperar();
  }

  hostDisconnected(): void {
    this.#conectado = false;
    this.#esperar();
  }

  #esperar(): void {
    this.#cancelar?.();
    this.#cancelar = this.#conectado && this.#faltando ? aoRegistrarIcone(this.#faltando, () => this.#host.requestUpdate()) : undefined;
  }
}
