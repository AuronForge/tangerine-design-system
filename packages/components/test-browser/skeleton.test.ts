import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cdp, commands as comandos, userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import { TgSkeleton as TgSkeletonDoAgregado } from '../src/index.js';
import { TgSkeleton } from '../src/skeleton.js';
import '../src/text.js';

// HIST-41: contrato do <tg-skeleton> (DA-49/49a): formas, linhas, tamanho do produto, avisos, movimento, leitura de tela e cores forçadas.
const criados: HTMLElement[] = [];
function criar<T extends HTMLElement>(html: string): T {
  const caixa = document.createElement('div');
  caixa.style.width = '200px';
  caixa.innerHTML = html;
  document.body.append(caixa);
  criados.push(caixa);
  return caixa.firstElementChild as T;
}
async function skeleton(html: string): Promise<TgSkeleton> {
  const el = criar<TgSkeleton>(html);
  await el.updateComplete;
  return el;
}
const comando = (nome: string, ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)[nome]!(ativo);
const formas = (el: TgSkeleton) => [...el.shadowRoot!.querySelectorAll<HTMLElement>('[part="base"]')];
const caixaDa = (el: Element) => {
  const r = el.getBoundingClientRect();
  return [Math.round(r.width), Math.round(r.height)];
};
const silenciar = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

beforeEach(async () => {
  const estilo = document.createElement('style');
  estilo.textContent = tokensCss;
  document.head.append(estilo);
  criados.push(estilo);
  await comando('movimentoReduzido', false);
});
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('text e lines', () => {
  it('CT-41.01: sem atributos é text com uma linha, na altura da linha do tg-text md', async () => {
    const aviso = silenciar();
    const el = await skeleton('<tg-skeleton></tg-skeleton>');
    expect(customElements.get('tg-skeleton')).toBe(TgSkeleton);
    expect(TgSkeletonDoAgregado).toBe(TgSkeleton);
    expect([el.variant, el.lines]).toEqual(['text', 1]);
    const texto = criar<HTMLElement & { updateComplete: Promise<boolean> }>('<tg-text>Pedido</tg-text>');
    await texto.updateComplete;
    expect(el.getBoundingClientRect().height).toBe(texto.getBoundingClientRect().height);
    expect(caixaDa(formas(el)[0]!)).toEqual([200, 16]);
    expect(aviso).not.toHaveBeenCalled();
  });
  it('CT-41.02: lines="3" mostra três linhas, com a última em 60% da largura', async () => {
    const el = await skeleton('<tg-skeleton lines="3"></tg-skeleton>');
    expect(formas(el).map((f) => caixaDa(f)[0])).toEqual([200, 200, 120]);
    expect(caixaDa(el)).toEqual([200, 72]);
  });
  it('CT-41.03: lines inválido vale 1 com aviso; 20 é aceito; acima de 20 vale 20 com aviso', async () => {
    const aviso = silenciar();
    for (const [dado, esperado, avisos] of [['0', 1, 1], ['-1', 1, 1], ['1.5', 1, 1], ['25.5', 1, 1], ['abc', 1, 1], ['', 1, 1], ['20', 20, 0], ['21', 20, 1]] as const) {
      aviso.mockClear();
      const el = await skeleton(`<tg-skeleton lines="${dado}"></tg-skeleton>`);
      expect([dado, el.lines, formas(el).length, aviso.mock.calls.length]).toEqual([dado, esperado, esperado, avisos]);
    }
  });
  it('lines por propriedade segue as mesmas regras, e remover o atributo ou atribuir undefined volta a 1 sem aviso', async () => {
    const aviso = silenciar();
    const el = await skeleton('<tg-skeleton lines="2"></tg-skeleton>');
    el.lines = 50;
    await el.updateComplete;
    expect([el.lines, el.getAttribute('lines'), aviso.mock.calls.length]).toEqual([20, '20', 1]);
    el.removeAttribute('lines');
    await el.updateComplete;
    expect(formas(el)).toHaveLength(1);
    el.lines = 3;
    await el.updateComplete;
    el.lines = undefined as unknown as number;
    await el.updateComplete;
    expect([el.lines, aviso.mock.calls.length]).toEqual([1, 1]);
  });
});

describe('rect, circle e variant', () => {
  it('CT-41.04: rect respeita o tamanho do host e ignora lines', async () => {
    const el = await skeleton('<tg-skeleton variant="rect" lines="3" style="width:120px;height:80px"></tg-skeleton>');
    expect(formas(el)).toHaveLength(1);
    expect(caixaDa(formas(el)[0]!)).toEqual([120, 80]);
  });
  it('CT-41.04: circle usa o menor lado; com um lado só, o outro o acompanha', async () => {
    for (const [estilo, lado] of [['width:120px;height:48px', 48], ['width:40px;height:90px', 40], ['width:48px', 48], ['height:48px', 48]] as const) {
      const el = await skeleton(`<tg-skeleton variant="circle" style="${estilo}"></tg-skeleton>`);
      expect([estilo, ...caixaDa(formas(el)[0]!)]).toEqual([estilo, lado, lado]);
      expect(getComputedStyle(formas(el)[0]!).borderTopLeftRadius).toBe('50%');
    }
  });
  it('CT-41.05: variant fora da lista vale text, com aviso', async () => {
    const aviso = silenciar();
    const el = await skeleton('<tg-skeleton variant="card"></tg-skeleton>');
    expect(el.variant).toBe('text');
    expect(aviso).toHaveBeenCalledTimes(1);
  });
  it('CT-41.10: --tg-skeleton-radius muda só o raio do rect, que por padrão é 4 px', async () => {
    const raio = async (atributos: string) => getComputedStyle(formas(await skeleton(`<tg-skeleton ${atributos}></tg-skeleton>`))[0]!).borderTopLeftRadius;
    expect(await raio('variant="rect" style="height:40px"')).toBe('4px');
    expect(await raio('variant="rect" style="height:40px;--tg-skeleton-radius:12px"')).toBe('12px');
    expect(await raio('style="--tg-skeleton-radius:12px"')).toBe('4px');
    expect(await raio('variant="circle" style="width:40px;--tg-skeleton-radius:12px"')).toBe('50%');
  });
});

describe('movimento', () => {
  it('o brilho anima cada forma em 1,5 s quando não há preferência por menos movimento', async () => {
    const el = await skeleton('<tg-skeleton lines="2"></tg-skeleton>');
    expect(el.shadowRoot!.getAnimations()).toHaveLength(2);
    expect(getComputedStyle(formas(el)[0]!).animationDuration).toBe('1.5s');
  });
});

describe('leitura de tela, foco, hidden e cores forçadas', () => {
  it('CT-41.07: o host define ariaHidden, não recebe foco e não cria live region', async () => {
    const original = Object.getOwnPropertyDescriptor(ElementInternals.prototype, 'ariaHidden')!;
    const definir = vi.spyOn(ElementInternals.prototype, 'ariaHidden', 'set').mockImplementation(function (this: ElementInternals, v) {
      original.set!.call(this, v);
    });
    const antes = criar<HTMLButtonElement>('<button>antes</button>');
    const el = await skeleton('<tg-skeleton lines="2"></tg-skeleton>');
    const depois = criar<HTMLButtonElement>('<button>depois</button>');
    expect(definir).toHaveBeenLastCalledWith('true');
    expect(el.shadowRoot!.querySelector('[aria-live], [role], [tabindex]')).toBeNull();
    antes.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
  });
  it.skipIf(!navigator.userAgent.includes('Chrome'))('CT-41.07: o skeleton fica fora da árvore de acessibilidade (Chromium, CDP)', async () => {
    const el = await skeleton('<tg-skeleton id="alvo"></tg-skeleton>');
    const sessao = cdp();
    await sessao.send('Accessibility.enable');
    await sessao.send('DOM.enable');
    const { root } = (await sessao.send('DOM.getDocument', { depth: -1, pierce: true })) as { root: No };
    interface No { backendNodeId: number; localName?: string; children?: No[]; contentDocument?: No }
    const achar = (no: No): No | undefined => (no.localName === 'tg-skeleton' ? no : [...(no.children ?? []), ...(no.contentDocument ? [no.contentDocument] : [])].map(achar).find(Boolean));
    const alvo = achar(root);
    expect(alvo, el.id).toBeDefined();
    const { nodes } = (await sessao.send('Accessibility.getPartialAXTree', { backendNodeId: alvo!.backendNodeId, fetchRelatives: false })) as { nodes: { ignored: boolean }[] };
    expect(nodes[0]!.ignored).toBe(true);
  });
  it('hidden esconde as três formas', async () => {
    for (const v of ['text', 'rect', 'circle']) {
      const el = await skeleton(`<tg-skeleton variant="${v}" hidden></tg-skeleton>`);
      expect(getComputedStyle(el).display).toBe('none');
    }
  });
  it('CT-41.09: em forced-colors a forma continua visível, pelo contorno', async () => {
    await comando('coresForcadas', true);
    try {
      if (!matchMedia('(forced-colors: active)').matches) return; // motor sem emulação
      const el = await skeleton('<tg-skeleton variant="rect" style="height:40px"></tg-skeleton>');
      const e = getComputedStyle(formas(el)[0]!);
      expect([e.borderTopStyle, e.borderTopWidth, e.animationName]).toEqual(['solid', '1px', 'none']);
      expect(caixaDa(el)).toEqual([200, 40]);
    } finally {
      await comando('coresForcadas', false);
    }
  });
});
