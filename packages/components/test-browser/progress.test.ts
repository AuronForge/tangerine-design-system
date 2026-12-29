import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cdp, commands as comandos, userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import { TgProgress as TgProgressDoAgregado } from '../src/index.js';
import { TgProgress } from '../src/progress.js';

// HIST-40: contrato do <tg-progress> (DA-49): indeterminado e determinado, papel e valores, nome, tamanhos, avisos, movimento e cores forçadas.
const criados: HTMLElement[] = [];
function criar<T extends HTMLElement>(html: string): T {
  const caixa = document.createElement('div');
  caixa.innerHTML = html;
  document.body.append(caixa);
  criados.push(caixa);
  return caixa.firstElementChild as T;
}
async function progress(html: string): Promise<TgProgress> {
  const el = criar<TgProgress>(html);
  await el.updateComplete;
  return el;
}
const comando = (nome: string, ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)[nome]!(ativo);
const parte = (el: TgProgress, nome: string) => el.shadowRoot!.querySelector<SVGCircleElement>(`[part="${nome}"]`)!;
const arco = (el: TgProgress) => parte(el, 'indicator').getAttribute('stroke-dasharray');
const animacoes = (el: TgProgress) => el.shadowRoot!.getAnimations();
const internos = new WeakMap<Element, ElementInternals>();
const anexar = HTMLElement.prototype.attachInternals;

// O que o ElementInternals define não aparece nos atributos do host: guarda o objeto de cada elemento para o teste ler.
beforeEach(async () => {
  vi.spyOn(HTMLElement.prototype, 'attachInternals').mockImplementation(function (this: HTMLElement) {
    const i = anexar.call(this);
    internos.set(this, i);
    return i;
  });
  await comando('movimentoReduzido', false);
});
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});
const aria = (el: TgProgress) => {
  const i = internos.get(el)!;
  return { papel: i.role, nome: i.ariaLabel, min: i.ariaValueMin, max: i.ariaValueMax, agora: i.ariaValueNow };
};
const silenciar = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

describe('estados e valores', () => {
  it('CT-40.01: sem value é indeterminado, com papel, faixa e nome, sem valor atual, e o arco de 25% gira', async () => {
    const el = await progress('<tg-progress label="Enviando"></tg-progress>');
    expect(customElements.get('tg-progress')).toBe(TgProgress);
    expect(TgProgressDoAgregado).toBe(TgProgress);
    expect(aria(el)).toEqual({ papel: 'progressbar', nome: 'Enviando', min: '0', max: '100', agora: null });
    expect(arco(el)).toBe('25 100');
    expect(animacoes(el)).toHaveLength(1);
  });
  it('CT-40.02: value 0, 40, 33.5 e 100 vão para o valor atual e para o arco, do topo em sentido horário', async () => {
    for (const v of [0, 40, 33.5, 100]) {
      const el = await progress(`<tg-progress label="Enviando" value="${v}"></tg-progress>`);
      expect(aria(el).agora).toBe(String(v));
      expect(arco(el)).toBe(`${v} 100`);
      expect(animacoes(el)).toHaveLength(0);
      // rotate(-90deg): o começo do círculo (3 horas) vai para o topo.
      const m = new DOMMatrix(getComputedStyle(el.shadowRoot!.querySelector('svg')!).transform);
      expect([Math.round(m.a), Math.round(m.b)]).toEqual([0, -1]);
    }
  });
  it('CT-40.03: value alterado e depois removido (atributo, undefined ou null) volta ao indeterminado', async () => {
    const el = await progress('<tg-progress label="Enviando" value="10"></tg-progress>');
    el.value = 60;
    await el.updateComplete;
    expect([aria(el).agora, el.getAttribute('value'), arco(el)]).toEqual(['60', '60', '60 100']);
    const remover = [() => el.removeAttribute('value'), () => (el.value = undefined), () => (el.value = null as unknown as undefined)];
    for (const acao of remover) {
      el.value = 60;
      await el.updateComplete;
      acao();
      await el.updateComplete;
      expect([el.value, aria(el).agora, el.hasAttribute('value'), arco(el)]).toEqual([undefined, null, false, '25 100']);
    }
  });
  it('CT-40.04: fora de 0 a 100 é limitado, por atributo e por propriedade, com aviso', async () => {
    const aviso = silenciar();
    for (const [dado, esperado] of [[-5, 0], [150, 100]] as const) {
      aviso.mockClear();
      const el = await progress(`<tg-progress label="Enviando" value="${dado}"></tg-progress>`);
      expect([el.value, aria(el).agora]).toEqual([esperado, String(esperado)]);
      expect(aviso).toHaveBeenCalledTimes(1);
      el.value = 50;
      await el.updateComplete;
      el.value = dado;
      await el.updateComplete;
      expect([el.value, aria(el).agora]).toEqual([esperado, String(esperado)]);
      expect(aviso).toHaveBeenCalledTimes(2);
    }
  });
  it('CT-40.05: value que não é número (texto ou vazio) vira indeterminado, com aviso', async () => {
    const aviso = silenciar();
    for (const ruim of ['abc', '']) {
      aviso.mockClear();
      const el = await progress(`<tg-progress label="Enviando" value="${ruim}"></tg-progress>`);
      expect([el.value, aria(el).agora, arco(el)]).toEqual([undefined, null, '25 100']);
      expect(aviso).toHaveBeenCalledTimes(1);
    }
    const el = await progress('<tg-progress label="Enviando"></tg-progress>');
    el.value = '40' as unknown as number;
    await el.updateComplete;
    expect(el.value).toBeUndefined();
  });
});

describe('nome acessível', () => {
  it('CT-40.06: sem label (ou só espaços) avisa uma vez e fica sem nome; com label, ele é o nome', async () => {
    const aviso = silenciar();
    const el = await progress('<tg-progress label="  "></tg-progress>');
    expect(aria(el).nome).toBeNull();
    el.value = 10;
    await el.updateComplete;
    expect(aviso).toHaveBeenCalledTimes(1);
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('sem label'));
    el.label = 'Enviando';
    await el.updateComplete;
    expect(aria(el).nome).toBe('Enviando');
    expect(aviso).toHaveBeenCalledTimes(1);
  });
  it.skipIf(!navigator.userAgent.includes('Chrome'))('CT-40.01/02: a árvore de acessibilidade traz progressbar com nome e valor (Chromium, CDP)', async () => {
    await progress('<tg-progress label="Enviando" value="40"></tg-progress>');
    await progress('<tg-progress label="Carregando"></tg-progress>');
    const sessao = cdp();
    await sessao.send('Accessibility.enable');
    const { frameTree } = (await sessao.send('Page.getFrameTree')) as { frameTree: { childFrames?: { frame: { id: string } }[] } };
    const frameId = frameTree.childFrames?.[0]?.frame.id;
    const { nodes } = (await sessao.send('Accessibility.getFullAXTree', frameId ? { frameId } : {})) as { nodes: { ignored?: boolean; role?: { value: string }; name?: { value: string }; value?: { value: unknown } }[] };
    const barras = nodes.filter((n) => !n.ignored && n.role?.value === 'progressbar');
    expect(barras.map((n) => n.name?.value)).toEqual(['Enviando', 'Carregando']);
    expect(Number(barras[0]!.value?.value)).toBe(40);
    expect(barras[1]!.value?.value || undefined).toBeUndefined();
  });
});

describe('tamanhos', () => {
  it('CT-40.07: sm, md e lg têm 16, 24 e 32 px, com traço de 2, 3 e 4 px; fora da lista vale md, com aviso', async () => {
    const aviso = silenciar();
    for (const [size, lado, traco] of [['sm', 16, 2], ['md', 24, 3], ['lg', 32, 4], ['xl', 24, 3]] as const) {
      const el = await progress(`<tg-progress label="Enviando" size="${size}"></tg-progress>`);
      const r = el.getBoundingClientRect();
      expect([r.width, r.height]).toEqual([lado, lado]);
      expect(el.shadowRoot!.querySelector('svg')!.getAttribute('viewBox')).toBe(`0 0 ${lado} ${lado}`);
      for (const nome of ['track', 'indicator']) {
        expect(parte(el, nome).getAttribute('stroke-width')).toBe(String(traco));
        expect(Number(parte(el, nome).getAttribute('r'))).toBe((lado - traco) / 2);
      }
    }
    expect(aviso).toHaveBeenCalledTimes(1);
  });
  it('valor de size fora da lista por propriedade desenha o md', async () => {
    const el = await progress('<tg-progress label="Enviando"></tg-progress>');
    el.size = 'xl' as 'lg';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 24 24');
  });
});

describe('movimento', () => {
  it('o determinado anima a mudança de value quando não há preferência por menos movimento', async () => {
    const el = await progress('<tg-progress label="Enviando" value="10"></tg-progress>');
    expect(getComputedStyle(parte(el, 'indicator')).transitionDuration).toBe('0.2s');
  });
  it('CT-40.09: com prefers-reduced-motion não há animação nem transição, e o indeterminado mostra o arco parado', async () => {
    await comando('movimentoReduzido', true);
    try {
      expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
      const parado = await progress('<tg-progress label="Enviando"></tg-progress>');
      expect(animacoes(parado)).toEqual([]);
      expect(getComputedStyle(parado.shadowRoot!.querySelector('svg')!).animationName).toBe('none');
      expect(arco(parado)).toBe('25 100');
      const valor = await progress('<tg-progress label="Enviando" value="10"></tg-progress>');
      valor.getAnimations({ subtree: true }); // força o cálculo de estilo antes da mudança
      valor.value = 90;
      await valor.updateComplete;
      expect(animacoes(valor)).toEqual([]);
      expect(getComputedStyle(parte(valor, 'indicator')).transitionDuration).toBe('0s');
    } finally {
      await comando('movimentoReduzido', false);
    }
  });
});

describe('sem anúncio, foco, hidden e cores forçadas', () => {
  it('CT-40.10: não há live region no host nem no shadow, e o desenho fica fora da leitura', async () => {
    const el = await progress('<tg-progress label="Enviando" value="40"></tg-progress>');
    expect(el.hasAttribute('aria-live')).toBe(false);
    expect(internos.get(el)!.ariaLive ?? null).toBeNull();
    expect(el.shadowRoot!.querySelector('[aria-live], [role], output')).toBeNull();
    expect(el.shadowRoot!.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });
  it('não recebe foco por Tab, e hidden esconde o elemento', async () => {
    const antes = criar<HTMLButtonElement>('<button>antes</button>');
    const el = await progress('<tg-progress label="Enviando"></tg-progress>');
    const depois = criar<HTMLButtonElement>('<button>depois</button>');
    antes.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
    el.hidden = true;
    expect(getComputedStyle(el).display).toBe('none');
  });
  it('CT-40.11: em forced-colors o indicador se distingue do trilho pela cor e pela espessura', async () => {
    const estilo = document.createElement('style');
    estilo.textContent = tokensCss;
    document.head.append(estilo);
    criados.push(estilo);
    await comando('coresForcadas', true);
    try {
      if (!matchMedia('(forced-colors: active)').matches) return; // motor sem emulação
      const el = await progress('<tg-progress label="Enviando" value="40"></tg-progress>');
      const [trilho, indicador] = ['track', 'indicator'].map((p) => getComputedStyle(parte(el, p)));
      expect(indicador!.stroke).not.toBe(trilho!.stroke);
      expect([trilho!.strokeWidth, indicador!.strokeWidth]).toEqual(['1px', '3px']);
    } finally {
      await comando('coresForcadas', false);
    }
  });
});
