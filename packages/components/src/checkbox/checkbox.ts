import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoMarcavel } from '../campo/campo-marcavel.js';
import { CampoValidavel } from '../campo/campo-validavel.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './checkbox.styles.js';
import '../icon.js';

/**
 * Caixa de seleção do Tangerine: um `<input type="checkbox">` nativo no shadow, escondido atrás da caixa desenhada, que mantém o foco, o
 * Espaço e o anúncio nativos. Marcado mostra o ícone `check`; misto, o `minus`. Participa do formulário (`ElementInternals`): envia o
 * `value` só quando marcado.
 *
 * @tag tg-checkbox
 * @formValue checked
 * @formEvent change
 * @fires input - A cada alternância (o evento nativo do `<input>`, uma vez por ação).
 * @fires change - A cada alternância, depois do `input`. O host recria o evento, porque o nativo não atravessa o shadow.
 * @csspart control - A caixa desenhada, com a marca.
 * @csspart label - O `<label>` do campo; o rótulo inteiro é área de clique.
 * @csspart hint - O texto de ajuda.
 * @csspart error - A mensagem de erro, com o ícone.
 * @cssprop [--tg-field-radius=var(--tg-radius-sm)] - Raio da borda da caixa.
 */
export class TgCheckbox extends CampoMarcavel(CampoValidavel) {
  static override styles = [estilosDoCampo, estilos];

  static override properties = {
    ...CampoMarcavel(CampoValidavel).properties,
    indeterminate: { type: Boolean, reflect: true },
  };

  /** Estado misto: o leitor de tela anuncia "misto". Só vale em um grupo com filhos; o clique do usuário o desliga, como no nativo. */
  declare indeterminate: boolean;

  #avisouMisto = false;

  constructor() {
    super();
    this.indeterminate = false;
  }

  protected get controle(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  override updated(): void {
    // O estado entra no <input> por aqui, e não por binding: só escreve quando difere, para não apagar o que o usuário fez.
    const controle = this.controle;
    if (controle) {
      if (controle.checked !== this.checked) controle.checked = this.checked;
      if (controle.indeterminate !== this.indeterminate) controle.indeterminate = this.indeterminate;
    }
    this.estado('indeterminate', this.indeterminate);
    this.#avisarMistoSemFilhos();
    super.updated();
    // Num grupo, o valor e a caixa pai são dele: avisa quando a caixa muda sem evento (por código, ao entrar ou ao redefinir).
    this.closest<HTMLElement & { caixaAtualizada?(): void }>('tg-checkbox-group')?.caixaAtualizada?.();
  }

  /** O estado misto representa um grupo com filhos marcados e não marcados (A11y, 25/12). Sem outro checkbox por perto, é erro de uso. */
  #avisarMistoSemFilhos(): void {
    if (!emDesenvolvimento || !this.indeterminate || this.#avisouMisto) return;
    // A caixa pai do `tg-checkbox-group` fica no shadow dele, longe das filhas.
    if ((this.getRootNode() as Partial<ShadowRoot>).host?.localName === 'tg-checkbox-group') return;
    const escopo = this.closest('fieldset, [role="group"], form') ?? this.getRootNode();
    const outros = (escopo as ParentNode).querySelectorAll?.('tg-checkbox, input[type="checkbox"]') ?? [];
    if (Array.from(outros).some((c) => c !== this)) return;
    this.#avisouMisto = true;
    avisar('<tg-checkbox> indeterminate só vale para um grupo com filhos (marcados e não marcados). Sem filhos, use o estado marcado ou desmarcado.');
  }

  /** `input` nativo (composed): o host já tem o estado novo quando seus ouvintes rodam. */
  #aoAlternar = (evento: Event): void => {
    const controle = evento.target as HTMLInputElement;
    this.checked = controle.checked;
    this.indeterminate = false;
    this.marcarAlterado();
    this.atualizarFormulario();
    this.sincronizarValidade();
  };

  #aoConfirmar = (): void => {
    this.marcarInteracao();
    this.recriarChange();
  };

  #aoSair = (): void => {
    this.marcarInteracao();
  };

  override render() {
    return this.renderizarCampo(
      html`<span class="caixa" part="control">
        <input
          id="controle"
          type="checkbox"
          name=${ifDefined(this.name || undefined)}
          value=${this.value}
          ?required=${this.required}
          ?disabled=${this.desativado}
          aria-invalid=${this.comErro ? 'true' : 'false'}
          aria-describedby=${ifDefined(this.idsDeDescricao)}
          @input=${this.#aoAlternar}
          @change=${this.#aoConfirmar}
          @blur=${this.#aoSair}
        />
        <tg-icon class="marca" name=${this.indeterminate ? 'minus' : 'check'} size="sm" aria-hidden="true"></tg-icon>
      </span>`,
      { rotuloAoLado: true },
    );
  }
}

registrar('tg-checkbox', TgCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'tg-checkbox': TgCheckbox;
  }
}
