import { LitElement, html, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { ESPACOS, type TgSpace } from '../espaco.js';
import { registrar } from '../registro.js';
import { estilos } from './stack.styles.js';

export type { TgSpace } from '../espaco.js';
export type TgStackDirection = 'column' | 'row';
export type TgStackAlign = 'start' | 'center' | 'end' | 'stretch';
export type TgStackJustify = 'start' | 'center' | 'end' | 'between';

const DIRECOES: readonly TgStackDirection[] = ['column', 'row'];
const ALINHAMENTOS: readonly TgStackAlign[] = ['start', 'center', 'end', 'stretch'];
const DISTRIBUICOES: readonly TgStackJustify[] = ['start', 'center', 'end', 'between'];

/**
 * Stack: itens em coluna ou em linha, com o mesmo espaço entre eles. Sem papel ARIA, sem foco e sem eventos: a ordem de leitura é a do
 * código, igual à visual. Em `row`, os itens só quebram de linha com `wrap`.
 *
 * @tag tg-stack
 * @slot - Os itens da pilha.
 */
export class TgStack extends LitElement {
  static override styles = estilos;

  static override properties = {
    direction: { reflect: true, converter: converterLista('tg-stack', 'direction', DIRECOES, 'column') },
    gap: { reflect: true, converter: converterLista('tg-stack', 'gap', ESPACOS, 'md') },
    align: { reflect: true, converter: converterLista('tg-stack', 'align', ALINHAMENTOS, 'stretch') },
    justify: { reflect: true, converter: converterLista('tg-stack', 'justify', DISTRIBUICOES, 'start') },
    wrap: { type: Boolean, reflect: true },
  };

  /** Direção dos itens: `column` (um abaixo do outro) ou `row` (lado a lado). */
  declare direction: TgStackDirection;
  /** Espaço entre os itens: `none`, `xs` (4 px), `sm` (8 px), `md` (16 px), `lg` (24 px) ou `xl` (32 px). */
  declare gap: TgSpace;
  /** Alinhamento no eixo cruzado: `start`, `center`, `end` ou `stretch`. */
  declare align: TgStackAlign;
  /** Distribuição no eixo principal: `start`, `center`, `end` ou `between` (itens nas pontas). */
  declare justify: TgStackJustify;
  /** Em `row`, deixa os itens quebrarem de linha. Não tem efeito em `column`. */
  declare wrap: boolean;

  constructor() {
    super();
    this.direction = 'column';
    this.gap = 'md';
    this.align = 'stretch';
    this.justify = 'start';
    this.wrap = false;
  }

  override render(): TemplateResult {
    return html`<slot></slot>`;
  }
}

registrar('tg-stack', TgStack);

declare global {
  interface HTMLElementTagNameMap {
    'tg-stack': TgStack;
  }
}
