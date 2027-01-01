import { html, type PropertyDeclaration, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoValidavel } from './campo-validavel.js';

/**
 * Base interna dos campos de texto (`tg-text-input` e `tg-password-input`, HIST-53, P1 do plano): o `value`, o valor inicial pelo atributo,
 * `placeholder`, `autocomplete`, `readonly`, `minlength`, `maxlength` e `pattern`, o `<input>` nativo com os ouvintes de `input`, `change` e
 * `blur`, a redefinição, a restauração, `select()` e `setSelectionRange()`. O que é só de um campo (o `type` e o `inputmode` do Text Input, o botão
 * do Password) fica na classe dele. Não é um elemento registrado nem API pública (não sai de `index.ts`).
 *
 * @internal
 */
export abstract class CampoDeTexto extends CampoValidavel {
  /** @internal */
  static override properties = {
    ...CampoValidavel.properties,
    value: {},
    placeholder: { reflect: true },
    autocomplete: { reflect: true },
    readonly: { type: Boolean, reflect: true },
    minlength: { type: Number, reflect: true },
    maxlength: { type: Number, reflect: true },
    pattern: { reflect: true },
  };

  /** Valor atual do campo. O atributo `value` é o valor inicial, usado ao redefinir o formulário. */
  declare value: string;
  /** Texto de exemplo mostrado com o campo vazio. Nunca substitui o rótulo. */
  declare placeholder: string;
  /** Dica de preenchimento automático (obrigatória em dados pessoais, WCAG 1.3.5). */
  declare autocomplete: string | undefined;
  /** Somente leitura: não entra na validação e continua enviando o valor. */
  declare readonly: boolean;
  /** Comprimento mínimo do texto. */
  declare minlength: number | undefined;
  /** Comprimento máximo do texto. */
  declare maxlength: number | undefined;
  /** Expressão regular que o texto deve casar. */
  declare pattern: string | undefined;

  #valorInicial = '';
  #alterado = false;
  // Verdadeiro enquanto o próprio campo escreve `value` (atributo inicial, redefinição): isso não conta como o código ter alterado o valor.
  #interno = false;

  constructor() {
    super();
    this.#interno = true;
    this.value = '';
    this.#interno = false;
    this.placeholder = '';
    this.readonly = false;
  }

  #escreverValor(valor: string): void {
    this.#interno = true;
    this.value = valor;
    this.#interno = false;
  }

  /**
   * Escrever `value` pelo código ou pela restauração do navegador vale como alteração (o atributo `value` deixa de sobrescrevê-lo) e chega
   * na hora ao formulário e ao `<input>`, sem esperar a renderização: `FormData` e `validity` lidos logo depois já veem o valor novo.
   *
   * @internal
   */
  override requestUpdate(nome?: PropertyKey, antigo?: unknown, opcoes?: PropertyDeclaration): void {
    if (nome === 'value') {
      if (!this.#interno) this.#alterado = true;
      this.#sincronizarValor();
    }
    super.requestUpdate(nome, antigo, opcoes);
  }

  #sincronizarValor(): void {
    // Lit chama `requestUpdate` ainda na construção da base, antes de `internals` existir.
    if (!this.internals) return;
    const controle = this.controle;
    if (controle && controle.value !== this.value) controle.value = this.value;
    this.gravarNoFormulario();
  }

  protected get controle(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  /** O atributo `value` é o valor inicial: vale como valor atual enquanto o usuário (ou o código) não o alterou. */
  override attributeChangedCallback(nome: string, antigo: string | null, novo: string | null): void {
    if (nome === 'value') {
      this.#valorInicial = novo ?? '';
      if (!this.#alterado) this.#escreverValor(this.#valorInicial);
      return;
    }
    super.attributeChangedCallback(nome, antigo, novo);
  }

  protected override aoRedefinir(): void {
    this.#alterado = false;
    this.#escreverValor(this.#valorInicial);
    this.#sincronizarValor();
  }

  protected override aoRestaurar(estado: string): void {
    this.value = estado;
  }

  override updated(): void {
    // O valor entra no <input> por aqui, e não por binding: só escreve quando difere. Reescrever o mesmo valor apagaria a marca de
    // "alterado pelo usuário" do navegador (e com ela `tooShort`) e moveria o cursor.
    const controle = this.controle;
    if (controle && controle.value !== this.value) controle.value = this.value;
    this.gravarNoFormulario();
    super.updated();
  }

  /** Escreve o valor no formulário. O estado de restauração do navegador acompanha o valor; o campo de senha troca isso. */
  protected gravarNoFormulario(): void {
    this.internals.setFormValue(this.value);
  }

  /** Desliga corretor, capitalização e autocorreção do `<input>` interno (a classe concreta decide quando). */
  protected get semCorrecao(): boolean {
    return false;
  }

  /** Seleciona todo o texto do campo. */
  select(): void {
    this.controle?.select();
  }

  /** Define o intervalo de seleção do texto. */
  setSelectionRange(inicio: number | null, fim: number | null, direcao?: 'forward' | 'backward' | 'none'): void {
    this.controle?.setSelectionRange(inicio, fim, direcao);
  }

  #aoDigitar = (evento: Event): void => {
    // O `input` nativo é composed e chega ao host sozinho; aqui só se guarda o valor, antes de qualquer ouvinte do host.
    this.value = (evento.target as HTMLInputElement).value;
    this.#alterado = true;
    this.gravarNoFormulario();
    this.sincronizarValidade();
  };

  #aoConfirmar = (): void => {
    this.marcarInteracao();
    this.recriarChange();
  };

  #aoSair = (): void => {
    if (this.#alterado) this.marcarInteracao();
  };

  /** O `<input>` nativo do campo, com o tipo e o teclado que a classe concreta escolhe. */
  protected renderizarInput(tipo: string, inputmode?: string): TemplateResult {
    return html`<input
      part="input"
      id="controle"
      type=${tipo}
      name=${ifDefined(this.name || undefined)}
      placeholder=${ifDefined(this.placeholder || undefined)}
      autocomplete=${ifDefined(this.autocomplete)}
      inputmode=${ifDefined(inputmode)}
      spellcheck=${ifDefined(this.semCorrecao ? 'false' : undefined)}
      autocapitalize=${ifDefined(this.semCorrecao ? 'off' : undefined)}
      autocorrect=${ifDefined(this.semCorrecao ? 'off' : undefined)}
      minlength=${ifDefined(this.minlength)}
      maxlength=${ifDefined(this.maxlength)}
      pattern=${ifDefined(this.pattern)}
      ?required=${this.required}
      ?readonly=${this.readonly}
      ?disabled=${this.desativado}
      aria-invalid=${this.comErro ? 'true' : 'false'}
      aria-describedby=${ifDefined(this.idsDeDescricao)}
      @input=${this.#aoDigitar}
      @change=${this.#aoConfirmar}
      @blur=${this.#aoSair}
    />`;
  }
}
