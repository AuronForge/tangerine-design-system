import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { ControladorDeIdioma } from '../idioma/controlador.js';
import { aoMudarMensagens, obterMensagem, type ChaveDeMensagem, type TangerinePartialMessages } from './mensagens.js';

/**
 * Controlador reativo do Lit que entrega os textos do componente no idioma ativo (HIST-13). Interno.
 * Segue a precedência: propriedade `messages`, depois `setTangerineMessages`, depois o catálogo padrão.
 * Pede nova renderização quando `setTangerineMessages` muda algo.
 */
export class ControladorDeMensagens implements ReactiveController {
  readonly #host: ReactiveControllerHost & Element;
  readonly #idioma: ControladorDeIdioma;
  readonly #propriedade: () => TangerinePartialMessages | undefined;
  #cancelar: (() => void) | undefined;

  /** `propriedade` devolve o valor atual da propriedade `messages` do componente (só propriedade JS, sem atributo). */
  constructor(host: ReactiveControllerHost & Element, propriedade: () => TangerinePartialMessages | undefined = () => undefined) {
    this.#host = host;
    this.#idioma = new ControladorDeIdioma(host);
    this.#propriedade = propriedade;
    host.addController(this);
  }

  /** Texto da chave no idioma ativo do componente. */
  t(chave: ChaveDeMensagem, ...args: unknown[]): string {
    return obterMensagem(this.#idioma.idioma, chave, this.#propriedade(), ...args);
  }

  hostConnected(): void {
    this.#cancelar = aoMudarMensagens(() => this.#host.requestUpdate());
    // Pode ter havido mudança enquanto o componente estava desconectado.
    this.#host.requestUpdate();
  }

  hostDisconnected(): void {
    this.#cancelar?.();
    this.#cancelar = undefined;
  }
}
