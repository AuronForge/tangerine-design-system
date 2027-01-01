import { CampoDeTexto } from '../campo/campo-de-texto.js';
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
export class TgTextInput extends CampoDeTexto {
  static override styles = [estilosDoCampo, estilos];

  static override properties = {
    ...CampoDeTexto.properties,
    type: { reflect: true },
    inputmode: { reflect: true },
  };

  /** Tipo do campo. */
  declare type: TgTextInputType;
  /** Teclado virtual sugerido. */
  declare inputmode: string | undefined;

  constructor() {
    super();
    this.type = 'text';
  }

  override willUpdate(): void {
    if (!TIPOS_DE_CAMPO.includes(this.type)) {
      avisar(`<tg-text-input> type="${String(this.type)}" é inválido; usando "text".`);
      this.type = 'text';
    }
  }

  override render() {
    return this.renderizarCampo(this.renderizarInput(this.type, this.inputmode));
  }
}

registrar('tg-text-input', TgTextInput);

declare global {
  interface HTMLElementTagNameMap {
    'tg-text-input': TgTextInput;
  }
}
