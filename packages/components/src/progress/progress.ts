import { LitElement, html, svg, type PropertyValues, type TemplateResult } from 'lit';
import { converterLista } from '../atributos.js';
import { avisar, emDesenvolvimento, registrar } from '../registro.js';
import { estilos } from './progress.styles.js';

export type TgProgressSize = 'sm' | 'md' | 'lg';

const TAMANHOS: readonly TgProgressSize[] = ['sm', 'md', 'lg'];
/** Diâmetro e traço em px de cada tamanho. */
const MEDIDAS: Record<TgProgressSize, readonly [diametro: number, traco: number]> = { sm: [16, 2], md: [24, 3], lg: [32, 4] };
/** Arco do indeterminado, em porcentagem da volta. */
const ARCO_INDETERMINADO = 25;

/** Número do atributo `value`. Ausente é indeterminado; vazio ou texto vira `NaN`, que `willUpdate` trata com aviso. */
const numero = {
  fromAttribute: (valor: string | null): number | undefined => (valor === null ? undefined : valor.trim() ? Number(valor) : Number.NaN),
};

/**
 * Progress circular: indica que uma operação está em andamento (sem `value`, indeterminado) ou quanto dela já foi feito (`value` de 0 a 100).
 * Só exibição, sem foco e sem eventos. O elemento é um `progressbar` com o nome de `label` e não anuncia as mudanças: quem tem a mensagem
 * de progresso é o produto. Com `prefers-reduced-motion`, fica parado.
 *
 * @tag tg-progress
 * @csspart track - O trilho do anel.
 * @csspart indicator - O arco que mostra o progresso.
 */
export class TgProgress extends LitElement {
  static override styles = estilos;

  static override properties = {
    value: { converter: numero, reflect: true },
    label: { reflect: true },
    size: { reflect: true, converter: converterLista('tg-progress', 'size', TAMANHOS, 'md') },
  };

  /** Progresso de 0 a 100. Sem ele, o Progress é indeterminado. Fora da faixa, vale o limite mais próximo. */
  declare value: number | undefined;
  /** Nome acessível, como "Enviando arquivo". Obrigatório: não aparece na tela, e sem ele há aviso em desenvolvimento. */
  declare label: string;
  /** Diâmetro: `sm` (16 px), `md` (24 px) ou `lg` (32 px). */
  declare size: TgProgressSize;

  readonly #internals: ElementInternals = this.attachInternals();
  #avisouSemNome = false;

  constructor() {
    super();
    this.value = undefined;
    this.label = '';
    this.size = 'md';
    this.#internals.role = 'progressbar';
    this.#internals.ariaValueMin = '0';
    this.#internals.ariaValueMax = '100';
  }

  override willUpdate(mudancas: PropertyValues<this>): void {
    if (mudancas.has('value')) this.value = this.#normalizar(this.value);
  }

  /** `undefined` e `null` são o indeterminado; o que não é número também, com aviso; fora de 0 a 100, o limite mais próximo, com aviso. */
  #normalizar(valor: number | null | undefined): number | undefined {
    if (valor === undefined || valor === null) return undefined;
    if (typeof valor !== 'number' || Number.isNaN(valor)) {
      avisar('<tg-progress> value não é um número; o progresso fica indeterminado. Informe um número de 0 a 100.');
      return undefined;
    }
    const limitado = Math.min(100, Math.max(0, valor));
    if (limitado !== valor) avisar(`<tg-progress> value=${valor} está fora de 0 a 100; usando ${limitado}.`);
    return limitado;
  }

  override updated(): void {
    const nome = this.label?.trim() ?? '';
    this.#internals.ariaLabel = nome || null;
    this.#internals.ariaValueNow = this.value === undefined ? null : String(this.value);
    if (!emDesenvolvimento) return;
    if (nome) this.#avisouSemNome = false;
    else if (!this.#avisouSemNome) {
      this.#avisouSemNome = true;
      avisar('<tg-progress> sem label: o progresso não tem nome acessível. Informe label (ex.: "Enviando arquivo").');
    }
  }

  override render(): TemplateResult {
    const [diametro, traco] = MEDIDAS[this.size] ?? MEDIDAS.md;
    const centro = diametro / 2;
    const raio = (diametro - traco) / 2;
    const indeterminado = this.value === undefined;
    // Com pathLength 100, o traço é a própria porcentagem da volta. Em 100, ele passa um pouco do fim para fechar o anel sem emenda no topo.
    const arco = `${this.value === 100 ? 101 : (this.value ?? ARCO_INDETERMINADO)} 100`;
    return html`<svg class=${indeterminado ? 'indeterminado' : 'determinado'} viewBox="0 0 ${diametro} ${diametro}" aria-hidden="true">
      ${svg`<circle part="track" class="trilho" cx=${centro} cy=${centro} r=${raio} stroke-width=${traco}></circle>
      <circle part="indicator" class="indicador" cx=${centro} cy=${centro} r=${raio} stroke-width=${traco} pathLength="100" stroke-dasharray=${arco}></circle>`}
    </svg>`;
  }
}

registrar('tg-progress', TgProgress);

declare global {
  interface HTMLElementTagNameMap {
    'tg-progress': TgProgress;
  }
}
