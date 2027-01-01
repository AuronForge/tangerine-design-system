import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { CampoValidavel } from '../campo/campo-validavel.js';
import { estilosDoCampo } from '../campo/campo.styles.js';
import { TgCheckbox } from '../checkbox/checkbox.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './checkbox-group.styles.js';

/**
 * Grupo de caixas de seleção do Tangerine. O grupo é o elemento do formulário (`ElementInternals`): envia uma entrada por caixa marcada,
 * todas com o `name` do grupo, e valida o `required`. Os `<tg-checkbox>` são filhos no light DOM e cada um é uma parada de Tab. Cada
 * clique numa caixa filha chega ao grupo como um `input` e um `change` (os da própria caixa); na caixa pai (`select-all`), o grupo dispara
 * um `input` e um `change` seus (DA-54e). A legenda (`label`) é o nome do grupo.
 *
 * @tag tg-checkbox-group
 * @slot - Os `<tg-checkbox>` do grupo.
 * @formValue value
 * @formEvent change
 * @fires input - A cada ação do usuário (numa caixa filha ou na caixa pai), uma vez por ação.
 * @fires change - A cada ação do usuário, depois do `input`.
 * @csspart label - A legenda do grupo.
 * @csspart group - O contêiner das caixas.
 * @csspart select-all - A caixa pai "Selecionar tudo".
 * @csspart hint - O texto de ajuda.
 * @csspart error - A mensagem de erro, com o ícone.
 */
export class TgCheckboxGroup extends CampoValidavel {
  /** @internal */
  static override shadowRootOptions: ShadowRootInit = { mode: 'open' };
  static override styles = [estilosDoCampo, estilos];

  /** @internal */
  static override properties = {
    ...CampoValidavel.properties,
    orientation: { reflect: true },
    selectAll: { type: Boolean, attribute: 'select-all', reflect: true },
  };

  /** Disposição das caixas. */
  declare orientation: 'vertical' | 'horizontal';
  /** Mostra a caixa pai, que marca ou desmarca todas as caixas habilitadas. Ela não envia valor. */
  declare selectAll: boolean;

  /** O último valor pedido por código ou escolhido pelo usuário: vale para caixas que entram depois. */
  #desejado: string[] | null = null;
  #vistas = new WeakSet<TgCheckbox>();
  /** O `disabled` próprio de cada filha, guardado enquanto o grupo está desabilitado. */
  #desabilitadasAntes = new WeakMap<TgCheckbox, boolean>();
  #avisouFilha = false;
  /** As filhas da última sincronização: quem saiu recebe de volta o próprio `disabled`. */
  #filhas: TgCheckbox[] = [];

  constructor() {
    super();
    this.orientation = 'vertical';
    this.selectAll = false;
    // Os eventos das filhas sobem até aqui depois que a própria caixa atualizou o `checked`.
    this.addEventListener('change', (e) => {
      if (e.target === this) return;
      this.#desejado = this.value;
      this.#atualizar();
    });
    this.addEventListener('input', () => this.#atualizar());
  }

  protected get controle(): null {
    return null;
  }

  #caixas(): TgCheckbox[] {
    return Array.from(this.querySelectorAll<TgCheckbox>('tg-checkbox')).filter((c) => c.closest('tg-checkbox-group') === this);
  }

  /** A caixa está habilitada por ela mesma (o `disabled` do grupo não conta)? */
  #habilitada(caixa: TgCheckbox): boolean {
    return !(this.#desabilitadasAntes.get(caixa) ?? caixa.disabled);
  }

  /** Os `value` das caixas marcadas, na ordem do DOM. Atribuir marca as caixas correspondentes, sem disparar evento. Não tem atributo. */
  get value(): string[] {
    const caixas = this.#caixas();
    // Sem caixas: o valor pedido antes de elas chegarem; se já houve caixas e saíram todas, nada.
    if (caixas.length === 0) return this.#filhas.length || this.hasUpdated ? [] : [...(this.#desejado ?? [])];
    return caixas.filter((c) => c.checked && this.#habilitada(c)).map((c) => c.value);
  }

  set value(valor: string[]) {
    this.#desejado = Array.isArray(valor) ? valor.map(String) : [];
    for (const caixa of this.#caixas()) this.#marcar(caixa, this.#desejado.includes(caixa.value));
    this.#atualizar();
  }

  #marcar(caixa: TgCheckbox, marcada: boolean): void {
    this.#vistas.add(caixa);
    caixa.marcarAlterado?.();
    caixa.checked = marcada;
    caixa.indeterminate = false;
  }

  /** Chamado pela filha quando ela renderiza (marcada por código, adicionada, reiniciada). @internal */
  caixaAtualizada(): void {
    this.requestUpdate();
  }

  /** Aplica às filhas o que é do grupo: valor pedido, `disabled` e o que elas não decidem sozinhas. */
  #sincronizar(): void {
    const caixas = this.#caixas();
    for (const saiu of this.#filhas) {
      if (caixas.includes(saiu) || !this.#desabilitadasAntes.has(saiu)) continue;
      saiu.disabled = this.#desabilitadasAntes.get(saiu) === true;
      this.#desabilitadasAntes.delete(saiu);
    }
    this.#filhas = caixas;
    for (const caixa of caixas) {
      if (!this.#vistas.has(caixa) && this.#desejado) this.#marcar(caixa, this.#desejado.includes(caixa.value));
      this.#vistas.add(caixa);
      if (this.disabled) {
        // Reabilitada por código com o grupo desabilitado: é o novo `disabled` próprio dela.
        if (!this.#desabilitadasAntes.has(caixa) || !caixa.disabled) this.#desabilitadasAntes.set(caixa, caixa.disabled);
        caixa.disabled = true;
      } else if (this.#desabilitadasAntes.has(caixa)) {
        caixa.disabled = this.#desabilitadasAntes.get(caixa) === true;
        this.#desabilitadasAntes.delete(caixa);
      }
      this.#ignorarDaFilha(caixa);
    }
  }

  /** `name`, `required`, `invalid`, `hint` e `errorMessage` da filha são do grupo: com eles, o valor iria duas vezes. */
  #ignorarDaFilha(caixa: TgCheckbox): void {
    if (!caixa.name && !caixa.required && !caixa.invalid && !caixa.hint && !caixa.errorMessage) return;
    caixa.name = '';
    caixa.required = false;
    caixa.invalid = false;
    caixa.hint = '';
    caixa.errorMessage = '';
    if (!emDesenvolvimento || this.#avisouFilha) return;
    this.#avisouFilha = true;
    avisar('<tg-checkbox-group> ignora name, required, invalid, hint e error-message das caixas: use os do grupo.');
  }

  /** A caixa pai acompanha as filhas habilitadas: marcada (todas), mista (parte) ou desmarcada (nenhuma). */
  #sincronizarPai(): void {
    const pai = this.renderRoot?.querySelector<TgCheckbox>('tg-checkbox');
    if (!pai) return;
    const habilitadas = this.#caixas().filter((c) => this.#habilitada(c));
    const marcadas = habilitadas.filter((c) => c.checked).length;
    const todas = marcadas > 0 && marcadas === habilitadas.length;
    pai.checked = todas;
    pai.indeterminate = marcadas > 0 && !todas;
  }

  #atualizar(): void {
    const valor = this.value;
    // O valor pedido acompanha as caixas já vistas; só continuam pendentes os valores que nenhuma delas tem.
    if (this.#desejado) {
      const vistos = new Set(this.#caixas().filter((c) => this.#vistas.has(c)).map((c) => c.value));
      if (vistos.size) this.#desejado = [...new Set([...valor, ...this.#desejado.filter((v) => !vistos.has(v))])];
    }
    let dados: FormData | null = null;
    if (this.name && valor.length) {
      dados = new FormData();
      for (const v of valor) dados.append(this.name, v);
    }
    this.internals.setFormValue(dados, JSON.stringify(valor));
    this.estado('checked', valor.length > 0);
    this.sincronizarValidade();
    this.#sincronizarPai();
  }

  protected override calcularValidade(): { flags: ValidityStateFlags; mensagem: string; ancora?: HTMLElement } | null {
    const personalizada = this.mensagemPersonalizada !== '';
    const faltando = this.required && this.value.length === 0;
    const caixas = this.#caixas();
    const primeira = caixas.find((c) => this.#habilitada(c)) ?? caixas[0];
    return {
      flags: { valueMissing: faltando, customError: personalizada },
      mensagem: personalizada ? this.mensagemPersonalizada : faltando ? this.mensagens.t('field.selectAtLeastOne') : '',
      // A âncora é o <input> da caixa, e não o host: no envio inválido o navegador só foca a âncora se ela mesma for focável.
      ancora: primeira?.shadowRoot?.querySelector('input') ?? primeira,
    };
  }

  protected override aoRedefinir(): void {
    // Cada filha volta ao próprio atributo `checked` (ela também é do formulário) e avisa o grupo.
    this.#desejado = null;
    // O grupo é redefinido antes das filhas: redefine-as já, para o `FormData` logo depois do `reset()` sair certo.
    for (const caixa of this.#caixas()) caixa.formResetCallback();
    this.#atualizar();
    this.requestUpdate();
  }

  protected override aoRestaurar(estado: string): void {
    this.value = JSON.parse(estado) as string[];
  }

  /** O clique (ou Espaço) na caixa pai: marca ou desmarca as habilitadas, sem evento nelas, e dispara um `input` e um `change` no grupo. */
  #aoAlternarTodas = (evento: Event): void => {
    evento.stopPropagation();
    if (this.desativado) return;
    const habilitadas = this.#caixas().filter((c) => this.#habilitada(c));
    const marcar = !habilitadas.every((c) => c.checked);
    for (const caixa of habilitadas) this.#marcar(caixa, marcar);
    this.#desejado = this.value;
    this.marcarInteracao();
    this.#atualizar();
    this.dispatchEvent(new Event('input', { bubbles: true }));
    this.recriarChange();
  };

  #aoSairDoFoco = (evento: FocusEvent): void => {
    const destino = evento.relatedTarget;
    if (destino instanceof Node && (this.contains(destino) || this.shadowRoot?.contains(destino))) return;
    this.marcarInteracao();
  };

  /** O foco vai para a caixa pai, se houver, ou para a primeira caixa habilitada. */
  override focus(opcoes?: FocusOptions): void {
    const pai = this.renderRoot?.querySelector<TgCheckbox>('tg-checkbox');
    (pai ?? this.#caixas().find((c) => this.#habilitada(c)))?.focus(opcoes);
  }

  /** As filhas acompanham o grupo antes de renderizar (sem segunda renderização). */
  protected override willUpdate(): void {
    this.#sincronizar();
  }

  override updated(): void {
    this.#atualizar();
    super.updated();
  }

  override render() {
    return html`<fieldset class="campo" aria-describedby=${ifDefined(this.idsDeDescricao)} ?disabled=${this.desativado} @focusout=${this.#aoSairDoFoco}>
      <legend part="label" class=${this.labelHidden ? 'so-leitor' : ''}
        >${this.label}${this.rotuloObrigatorio ? html` <span class="obrigatorio">(${this.mensagens.t('field.required')})</span>` : nothing}</legend
      >
      <div part="group" class=${this.orientation === 'horizontal' ? 'grupo horizontal' : 'grupo'}>
        ${this.selectAll
          ? html`<tg-checkbox
              part="select-all"
              label=${this.mensagens.t('checkbox.selectAll')}
              ?disabled=${this.desativado}
              @input=${(e: Event) => e.stopPropagation()}
              @change=${this.#aoAlternarTodas}
            ></tg-checkbox>`
          : nothing}
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      ${this.hint ? html`<div part="hint" id="dica">${this.hint}</div>` : nothing}
      ${this.renderizarErro()}
      ${this.accessibleDescription ? html`<span id="descricao" hidden>${this.accessibleDescription}</span>` : nothing}
    </fieldset>`;
  }
}

registrar('tg-checkbox-group', TgCheckboxGroup);

declare global {
  interface HTMLElementTagNameMap {
    'tg-checkbox-group': TgCheckboxGroup;
  }
}
