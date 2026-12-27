import { html, nothing, type TemplateResult } from 'lit';
import '../icon.js';
import { CampoBase } from './campo-base.js';

/**
 * Campo com validação e erro (`tg-text-input`, `tg-checkbox`, `tg-radio-group`): acrescenta à `CampoBase` as propriedades
 * `required`, `invalid` e `errorMessage`, a cópia da validade do controle para o host (`internals.setValidity`), os estados CSS
 * `invalid` e `user-invalid` e o bloco de erro. O Switch não herda daqui, porque não tem validação (contrato, seção 5). Não é
 * um elemento registrado nem faz parte da API pública (não sai de `index.ts`).
 *
 * @internal
 */
export abstract class CampoValidavel extends CampoBase {
  static override properties = {
    ...CampoBase.properties,
    errorMessage: { attribute: 'error-message', reflect: true },
    invalid: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
  };

  /** Mensagem de erro do produto, mostrada no estado de erro. Sem ela, vale a mensagem nativa de validação. */
  declare errorMessage: string;
  /** Força o estado de erro. */
  declare invalid: boolean;
  /** Campo obrigatório. */
  declare required: boolean;

  // Estado interno (fora da API pública): pede nova renderização quando a interação ou a validade mudam.
  #interagiu = false;
  #validade = true;

  protected get _interagiu(): boolean {
    return this.#interagiu;
  }
  protected set _interagiu(valor: boolean) {
    if (valor === this.#interagiu) return;
    this.#interagiu = valor;
    this.requestUpdate();
  }
  protected get _validade(): boolean {
    return this.#validade;
  }
  protected set _validade(valor: boolean) {
    if (valor === this.#validade) return;
    this.#validade = valor;
    this.requestUpdate();
  }

  constructor() {
    super();
    this.errorMessage = '';
    this.invalid = false;
    this.required = false;
    // O navegador dispara `invalid` no host na tentativa de envio de um formulário com campo inválido.
    this.addEventListener('invalid', () => {
      this._interagiu = true;
    });
  }

  /** @internal */
  override formResetCallback(): void {
    this._interagiu = false;
    super.formResetCallback();
  }

  /**
   * Gancho da validade (P2 do plano da HIST-33): devolve as flags, a mensagem e a âncora do balão nativo. O padrão lê o controle
   * nativo interno; o Radio Group o sobrescreve, porque não tem `<input>` nativo.
   */
  protected calcularValidade(): { flags: ValidityStateFlags; mensagem: string; ancora?: HTMLElement } | null {
    const controle = this.controle;
    if (!controle) return null;
    const v = controle.validity;
    const personalizada = this.mensagemPersonalizada !== '';
    return {
      flags: {
        valueMissing: v.valueMissing,
        typeMismatch: v.typeMismatch,
        patternMismatch: v.patternMismatch,
        tooLong: v.tooLong,
        tooShort: v.tooShort,
        rangeUnderflow: v.rangeUnderflow,
        rangeOverflow: v.rangeOverflow,
        stepMismatch: v.stepMismatch,
        badInput: v.badInput,
        customError: personalizada,
      },
      mensagem: personalizada ? this.mensagemPersonalizada : controle.validationMessage,
      ancora: controle,
    };
  }

  /** O controle nativo interno que dá a validade ao campo. */
  protected abstract get controle(): (HTMLElement & { validity: ValidityState; validationMessage: string }) | null;

  /**
   * Copia a validade para o host (`internals.setValidity`), com o controle como âncora do balão nativo, e liga ou desliga o estado
   * CSS `invalid`. A mensagem de `setCustomValidity` entra como `customError`.
   */
  protected override sincronizarValidade(): void {
    const calculo = this.calcularValidade();
    if (!calculo) return;
    const invalido = Object.values(calculo.flags).some(Boolean);
    if (invalido) this.internals.setValidity(calculo.flags, calculo.mensagem, calculo.ancora);
    else this.internals.setValidity({});
    this.estado('invalid', invalido);
    this.estado('user-invalid', invalido && this._interagiu);
    this._validade = !invalido;
  }

  /** O campo mostra o estado de erro? `invalid` força; a regra nativa só vale depois de interação ou tentativa de envio. */
  protected get comErro(): boolean {
    return this.invalid || (!this._validade && this._interagiu);
  }

  /** Marca que houve interação (saída do campo, confirmação ou envio) e atualiza o estado `user-invalid`. */
  protected marcarInteracao(): void {
    this._interagiu = true;
  }

  protected override get textoDoErro(): string {
    if (!this.comErro) return '';
    return this.errorMessage || this.internals.validationMessage;
  }

  protected override get rotuloObrigatorio(): boolean {
    return this.required;
  }

  protected override renderizarErro(): TemplateResult | typeof nothing {
    const erro = this.textoDoErro;
    return erro
      ? html`<div part="error" id="erro"><tg-icon name="circle-exclamation" size="sm" aria-hidden="true"></tg-icon><span>${erro}</span></div>`
      : nothing;
  }

  override updated(): void {
    this.sincronizarValidade();
    super.updated();
  }
}
