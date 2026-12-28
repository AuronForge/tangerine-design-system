import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoBase } from '../campo/campo-base.js';
import { CampoMarcavel } from '../campo/campo-marcavel.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { registrar } from '../registro.js';
import { estilos } from './switch.styles.js';

/**
 * Interruptor do Tangerine: um `<input type="checkbox" role="switch">` nativo no shadow, escondido atrás do trilho desenhado, que mantém
 * o foco, o Espaço (Enter não alterna) e o anúncio nativos. O efeito é imediato, por isso não tem `required`, `invalid` nem mensagem de
 * erro; para "aceito os termos", use o Checkbox. O texto de estado ("Ligado" ou "Desligado") fica visível ao lado do trilho, fora do
 * `<label>` e com `aria-hidden`, para o estado ser anunciado uma vez só. O rótulo descreve o controle ("Notificações"), não o estado.
 *
 * @tag tg-switch
 * @formValue checked
 * @formEvent change
 * @fires input - A cada alternância (o evento nativo do `<input>`, uma vez por ação).
 * @fires change - A cada alternância, depois do `input`. O host recria o evento, porque o nativo não atravessa o shadow.
 * @csspart track - O trilho desenhado.
 * @csspart thumb - O botão que desliza no trilho.
 * @csspart label - O `<label>` do campo; o rótulo inteiro é área de clique.
 * @csspart state - O texto de estado ("Ligado" ou "Desligado").
 * @csspart hint - O texto de ajuda.
 */
export class TgSwitch extends CampoMarcavel(CampoBase) {
  static override styles = [estilosDoCampo, estilos];

  static override properties = {
    ...CampoMarcavel(CampoBase).properties,
  };

  protected get controle(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  override updated(): void {
    // O estado entra no <input> por aqui, e não por binding: só escreve quando difere, para não apagar o que o usuário fez.
    const controle = this.controle;
    if (controle && controle.checked !== this.checked) controle.checked = this.checked;
    super.updated();
  }

  /** `input` nativo (composed): o host já tem o estado novo quando seus ouvintes rodam. */
  #aoAlternar = (evento: Event): void => {
    this.checked = (evento.target as HTMLInputElement).checked;
    this.marcarAlterado();
    this.atualizarFormulario();
  };

  #aoConfirmar = (): void => {
    this.recriarChange();
  };

  override render() {
    return this.renderizarCampo(
      html`<span class="controle-switch">
        <span class="trilho" part="track">
          <input
            id="controle"
            type="checkbox"
            role="switch"
            name=${ifDefined(this.name || undefined)}
            value=${this.value}
            aria-checked=${this.checked ? 'true' : 'false'}
            ?disabled=${this.desativado}
            aria-describedby=${ifDefined(this.idsDeDescricao)}
            @input=${this.#aoAlternar}
            @change=${this.#aoConfirmar}
          />
          <span class="botao" part="thumb" aria-hidden="true"></span>
        </span>
        <span class="estado" part="state" aria-hidden="true">${this.mensagens.t(this.checked ? 'switch.on' : 'switch.off')}</span>
      </span>`,
      { rotuloAoLado: true },
    );
  }
}

registrar('tg-switch', TgSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'tg-switch': TgSwitch;
  }
}
