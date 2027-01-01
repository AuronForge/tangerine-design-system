import type { CampoBase } from './campo-base.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Construtor<T> = abstract new (...args: any[]) => T;

/** O que o mixin acrescenta à classe que o recebe (o tipo de retorno é explícito para o `.d.ts` não expor membros protegidos). */
export interface CampoMarcavelApi {
  /** Estado atual: marcado ou ligado. O atributo `checked` é o estado inicial, usado ao redefinir o formulário. */
  checked: boolean;
  /** Valor enviado no formulário, só quando marcado ou ligado. */
  value: string;
  /**
   * Escreve o valor no formulário (`setFormValue`) agora, sem esperar a renderização. Chamado depois de uma ação do usuário.
   * @internal
   */
  atualizarFormulario(): void;
  /**
   * Marca que o usuário alterou o estado: o atributo `checked` deixa de valer como estado atual.
   * @internal
   */
  marcarAlterado(): void;
}

/**
 * Mixin dos campos marcáveis (`tg-checkbox` e, na HIST-35, `tg-switch`): o estado `checked`, o `value` enviado só quando
 * marcado, a redefinição para o atributo `checked`, a restauração do navegador e o estado CSS `:state(checked)`. Aplica-se a
 * `CampoValidavel` (Checkbox) ou a `CampoBase` (Switch), por isso é um mixin e não uma classe (DA-47d). Interno: não sai de `index.ts`.
 *
 * @mixin
 * @internal
 */
export function CampoMarcavel<B extends Construtor<CampoBase>>(Base: B): B & Construtor<CampoMarcavelApi> {
  abstract class Marcavel extends Base {
    /** @internal */
    static properties = {
      ...(Base as unknown as { properties: Record<string, unknown> }).properties,
      checked: { type: Boolean },
      value: {},
    };

    /** Estado atual: marcado ou ligado. O atributo `checked` é o estado inicial, usado ao redefinir o formulário. */
    declare checked: boolean;
    /** Valor enviado no formulário, só quando marcado ou ligado. */
    declare value: string;

    #inicial = false;
    #alterado = false;

    constructor(...args: any[]) {
      super(...args);
      this.checked = false;
      this.value = 'on';
    }

    /** O atributo `checked` é o estado inicial: vale como estado atual enquanto o usuário não o alterou. */
    override attributeChangedCallback(nome: string, antigo: string | null, novo: string | null): void {
      if (nome === 'checked') {
        this.#inicial = novo !== null;
        if (!this.#alterado) this.checked = this.#inicial;
        return;
      }
      super.attributeChangedCallback(nome, antigo, novo);
    }

    protected override aoRedefinir(): void {
      this.#alterado = false;
      this.checked = this.#inicial;
    }

    protected override aoRestaurar(estado: string): void {
      this.checked = estado === 'marcado';
    }

    /** @internal */
    marcarAlterado(): void {
      this.#alterado = true;
    }

    /** @internal */
    atualizarFormulario(): void {
      this.internals.setFormValue(this.checked ? this.value : null, this.checked ? 'marcado' : 'desmarcado');
      this.estado('checked', this.checked);
    }

    override updated(): void {
      this.atualizarFormulario();
      super.updated();
    }
  }
  return Marcavel as unknown as B & Construtor<CampoMarcavelApi>;
}
