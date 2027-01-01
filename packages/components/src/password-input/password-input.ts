import { html, type PropertyValues } from 'lit';
import '../icon.js';
import { CampoDeTexto } from '../campo/campo-de-texto.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { registrar } from '../registro.js';
import { estilos as estilosDoTextInput } from '../text-input/text-input.styles.js';
import { estilos } from './password-input.styles.js';

/**
 * Campo de senha do Tangerine: um `<input type="password">` no shadow, com rótulo, dica, erro e um botão para mostrar ou ocultar a senha.
 * Participa do formulário (`ElementInternals`). O `value` nunca vai para atributo, log nem aviso. Não tem `type`: o tipo interno é `password`,
 * ou `text` enquanto `revealed` está ligado, e volta a `password` ao redefinir e ao enviar o formulário.
 *
 * @tag tg-password-input
 * @formValue value
 * @formEvent input
 * @fires input - A cada alteração do texto (o evento nativo do `<input>`, uma vez por alteração). Alternar `revealed` não o dispara.
 * @fires change - Na confirmação (sair do campo ou Enter). O host recria o evento, porque o nativo não atravessa o shadow.
 * @csspart label - O `<label>` do campo.
 * @csspart input - O `<input>` nativo interno.
 * @csspart toggle - O botão de mostrar ou ocultar a senha.
 * @csspart hint - O texto de ajuda.
 * @csspart error - A mensagem de erro, com o ícone.
 * @cssprop [--tg-field-radius=var(--tg-radius-md)] - Raio da borda do campo.
 */
export class TgPasswordInput extends CampoDeTexto {
  static override styles = [estilosDoCampo, estilosDoTextInput, estilos];

  static override properties = {
    ...CampoDeTexto.properties,
    revealed: { type: Boolean, reflect: true },
  };

  /** A senha está visível? O botão alterna este valor e o produto também pode escrever nele. Volta a `false` ao redefinir e ao enviar o formulário. */
  declare revealed: boolean;

  #formulario: HTMLFormElement | null = null;

  constructor() {
    super();
    this.revealed = false;
    this.autocomplete = 'current-password';
  }

  protected override aoRedefinir(): void {
    this.revealed = false;
    // Na hora, sem esperar a renderização: quem lê o campo logo depois do reset nunca o vê como texto.
    if (this.controle) this.controle.type = 'password';
    super.aoRedefinir();
  }

  // A troca de `type` reinicia a seleção do `<input>`: guarda o cursor antes de renderizar e devolve depois, venha a mudança do botão ou do código.
  #selecao: [number | null, number | null] | null = null;

  protected override willUpdate(alterados: PropertyValues): void {
    super.willUpdate(alterados);
    const controle = this.controle;
    if (alterados.has('revealed') && controle && this.hasUpdated) this.#selecao = [controle.selectionStart, controle.selectionEnd];
  }

  override updated(): void {
    super.updated();
    const selecao = this.#selecao;
    this.#selecao = null;
    if (selecao && selecao[0] !== null && selecao[1] !== null) this.controle?.setSelectionRange(selecao[0], selecao[1]);
  }

  // A senha vai ao formulário, mas o navegador não guarda cópia dela no estado de restauração (fica vazio e é ignorado ao restaurar).
  protected override gravarNoFormulario(): void {
    this.internals.setFormValue(this.value, '');
  }

  protected override aoRestaurar(_estado: string): void {
    // Propositalmente vazio: a senha não volta ao campo pela restauração do navegador.
  }

  // Enquanto revelada, o corretor de alguns navegadores enviaria o texto a serviços externos.
  protected override get semCorrecao(): boolean {
    return this.revealed;
  }

  /** @internal */
  formAssociatedCallback(formulario: HTMLFormElement | null): void {
    this.#formulario?.removeEventListener('submit', this.#aoEnviar, true);
    this.#formulario = formulario;
    formulario?.addEventListener('submit', this.#aoEnviar, true);
  }

  // Fase de captura, antes de o navegador montar o `FormData`: o gerenciador de senhas nunca vê o campo como texto depois do envio.
  #aoEnviar = (): void => {
    this.revealed = false;
    if (this.controle) this.controle.type = 'password';
  };

  #alternar(): void {
    this.revealed = !this.revealed;
  }

  override render() {
    return this.renderizarCampo(
      html`<div class="com-botao">
        ${this.renderizarInput(this.revealed ? 'text' : 'password')}
        <button
          part="toggle"
          type="button"
          aria-label=${this.mensagens.t('passwordField.show')}
          aria-pressed=${this.revealed ? 'true' : 'false'}
          ?disabled=${this.desativado}
          @click=${() => this.#alternar()}
        >
          <tg-icon name=${this.revealed ? 'eye-slash' : 'eye'} size="sm" aria-hidden="true"></tg-icon>
        </button>
      </div>`,
    );
  }
}

registrar('tg-password-input', TgPasswordInput);

declare global {
  interface HTMLElementTagNameMap {
    'tg-password-input': TgPasswordInput;
  }
}
