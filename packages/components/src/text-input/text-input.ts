import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoValidavel } from '../campo/campo-validavel.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { avisar, registrar } from '../registro.js';
import { estilos } from './text-input.styles.js';

export type TgTextInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
export const TIPOS_DE_CAMPO: readonly TgTextInputType[] = ['text', 'email', 'password', 'search', 'tel', 'url'];

/**
 * Campo de texto do Tangerine: um `<input>` nativo no shadow, com rótulo, dica e erro. Participa do formulário
 * (`ElementInternals`) e expõe a API de validação nativa no host.
 *
 * @tag tg-text-input
 * @formValue value
 * @formEvent input
 * @fires input - A cada alteração do texto (o evento nativo do `<input>`, uma vez por alteração).
 * @fires change - Na confirmação (sair do campo ou Enter). O host recria o evento, porque o nativo não atravessa o shadow.
 * @csspart label - O `<label>` do campo.
 * @csspart input - O `<input>` nativo interno.
 * @csspart hint - O texto de ajuda.
 * @csspart error - A mensagem de erro, com o ícone.
 * @cssprop [--tg-field-radius=var(--tg-radius-md)] - Raio da borda do campo.
 */
export class TgTextInput extends CampoValidavel {
  static override styles = [estilosDoCampo, estilos];

  static override properties = {
    ...CampoValidavel.properties,
    value: {},
    type: { reflect: true },
    placeholder: { reflect: true },
    autocomplete: { reflect: true },
    inputmode: { reflect: true },
    readonly: { type: Boolean, reflect: true },
    minlength: { type: Number, reflect: true },
    maxlength: { type: Number, reflect: true },
    pattern: { reflect: true },
  };

  /** Valor atual do campo. O atributo `value` é o valor inicial, usado ao redefinir o formulário. */
  declare value: string;
  /** Tipo do campo. */
  declare type: TgTextInputType;
  /** Texto de exemplo mostrado com o campo vazio. Nunca substitui o rótulo. */
  declare placeholder: string;
  /** Dica de preenchimento automático (obrigatória em dados pessoais, WCAG 1.3.5). */
  declare autocomplete: string | undefined;
  /** Teclado virtual sugerido. */
  declare inputmode: string | undefined;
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

  constructor() {
    super();
    this.value = '';
    this.type = 'text';
    this.placeholder = '';
    this.readonly = false;
  }

  protected get controle(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  /** O atributo `value` é o valor inicial: vale como valor atual enquanto o usuário (ou o código) não o alterou. */
  override attributeChangedCallback(nome: string, antigo: string | null, novo: string | null): void {
    if (nome === 'value') {
      this.#valorInicial = novo ?? '';
      if (!this.#alterado) this.value = this.#valorInicial;
      return;
    }
    super.attributeChangedCallback(nome, antigo, novo);
  }

  protected override aoRedefinir(): void {
    this.#alterado = false;
    this.value = this.#valorInicial;
  }

  protected override aoRestaurar(estado: string): void {
    this.value = estado;
  }

  override willUpdate(): void {
    if (!TIPOS_DE_CAMPO.includes(this.type)) {
      avisar(`<tg-text-input> type="${String(this.type)}" é inválido; usando "text".`);
      this.type = 'text';
    }
  }

  override updated(): void {
    // O valor entra no <input> por aqui, e não por binding: só escreve quando difere. Reescrever o mesmo valor apagaria a marca de
    // "alterado pelo usuário" do navegador (e com ela `tooShort`) e moveria o cursor.
    const controle = this.controle;
    if (controle && controle.value !== this.value) controle.value = this.value;
    this.internals.setFormValue(this.value);
    super.updated();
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
    this.internals.setFormValue(this.value);
    this.sincronizarValidade();
  };

  #aoConfirmar = (): void => {
    this.marcarInteracao();
    this.recriarChange();
  };

  #aoSair = (): void => {
    if (this.#alterado) this.marcarInteracao();
  };

  override render() {
    return this.renderizarCampo(
      html`<input
        part="input"
        id="controle"
        type=${this.type}
        name=${ifDefined(this.name || undefined)}
        placeholder=${ifDefined(this.placeholder || undefined)}
        autocomplete=${ifDefined(this.autocomplete)}
        inputmode=${ifDefined(this.inputmode)}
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
      />`,
    );
  }
}

registrar('tg-text-input', TgTextInput);

declare global {
  interface HTMLElementTagNameMap {
    'tg-text-input': TgTextInput;
  }
}
