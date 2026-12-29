import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands as comandos, userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import '../src/badge.js';
import { TgBadge } from '../src/badge.js';
import { TgBadge as TgBadgeDoAgregado } from '../src/index.js';

// HIST-38: contrato do <tg-badge> (DA-49): texto, contagem com max, ponto, nome acessível, avisos e ausência de foco e de eventos.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
const coresForcadas = (ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)['coresForcadas']!(ativo);
async function badge(html: string): Promise<TgBadge> {
  const el = criar(html) as TgBadge;
  await el.updateComplete;
  return el;
}
// O ariaHidden do ElementInternals não aparece em `el.ariaHidden`: o espião no setter guarda o último valor que o badge definiu.
async function ariaHiddenDoHost(html: string): Promise<string | null | undefined> {
  const original = Object.getOwnPropertyDescriptor(ElementInternals.prototype, 'ariaHidden')!;
  const valores: (string | null)[] = [];
  Object.defineProperty(ElementInternals.prototype, 'ariaHidden', {
    ...original,
    set(this: ElementInternals, v: string | null) {
      valores.push(v);
      original.set!.call(this, v);
    },
  });
  try {
    await badge(html);
  } finally {
    Object.defineProperty(ElementInternals.prototype, 'ariaHidden', original);
  }
  return valores.at(-1);
}
const base = (el: TgBadge) => el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
const visivel = (el: TgBadge) => el.shadowRoot!.querySelector<HTMLElement>('.texto');
const lido = (el: TgBadge) => el.shadowRoot!.querySelector<HTMLElement>('.so-leitor');
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('registro, padrões e atributos', () => {
  it('CT-38.01: a tag tg-badge é a classe TgBadge, com shadow root aberto, exportada pelo agregado, e mostra o texto como neutral md', async () => {
    const el = await badge('<tg-badge label="Novo"></tg-badge>');
    expect(customElements.get('tg-badge')).toBe(TgBadge);
    expect(TgBadgeDoAgregado).toBe(TgBadge);
    expect(el.shadowRoot?.mode).toBe('open');
    expect(visivel(el)?.textContent).toBe('Novo');
    expect([el.color, el.size, el.max]).toEqual(['neutral', 'md', 99]);
    expect(el.getAttribute('color')).toBe('neutral');
  });
  it('CT-38.10: color e size fora da lista caem no padrão e avisam', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await badge('<tg-badge label="Novo" color="x" size="y"></tg-badge>');
    expect([el.color, el.size]).toEqual(['neutral', 'md']);
    expect(aviso).toHaveBeenCalledTimes(2);
  });
  it('CT-38.02: as medidas de cada tamanho (altura, texto, peso, padding) e a pílula', async () => {
    document.head.insertAdjacentHTML('beforeend', `<style id="tk">${tokensCss}</style>`);
    criados.push(document.getElementById('tk') as HTMLElement);
    const sm = await badge('<tg-badge label="Novo" size="sm"></tg-badge>');
    const md = await badge('<tg-badge label="Novo" size="md"></tg-badge>');
    const medidas = (el: TgBadge) => {
      const e = getComputedStyle(base(el));
      return [e.minHeight, e.fontSize, e.fontWeight, e.paddingLeft, e.borderTopLeftRadius];
    };
    expect(medidas(sm)).toEqual(['20px', '12px', '500', '6px', '999px']);
    expect(medidas(md)).toEqual(['24px', '14px', '500', '8px', '999px']);
    expect(sm.getBoundingClientRect().height).toBeGreaterThanOrEqual(20);
    expect(md.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  });
  it('um dígito é um círculo: largura mínima igual à altura', async () => {
    const el = await badge('<tg-badge count="5"></tg-badge>');
    const r = el.getBoundingClientRect();
    expect(r.width).toBe(r.height);
  });
});

describe('contagem e max', () => {
  it('CT-38.03: 5 e 99 aparecem; 100 vira "99+" visível e o leitor recebe "100"', async () => {
    for (const [n, texto] of [['5', '5'], ['99', '99'], ['100', '99+']] as const) {
      const el = await badge(`<tg-badge count="${n}"></tg-badge>`);
      expect(visivel(el)?.textContent).toBe(texto);
      expect(visivel(el)?.getAttribute('aria-hidden')).toBe('true');
      expect(lido(el)?.textContent).toBe(n);
    }
  });
  it('CT-38.04: max="9" com count="10" mostra "9+" e o número completo fica no texto oculto', async () => {
    const el = await badge('<tg-badge count="10" max="9"></tg-badge>');
    expect(visivel(el)?.textContent).toBe('9+');
    expect(lido(el)?.textContent).toBe('10');
  });
  it('CT-38.05: count="0" mostra "0" e não vira ponto', async () => {
    const el = await badge('<tg-badge count="0"></tg-badge>');
    expect(visivel(el)?.textContent).toBe('0');
    expect(base(el).classList.contains('ponto')).toBe(false);
  });
  it('CT-38.06: count negativo, decimal ou não numérico avisa e vale 0', async () => {
    for (const ruim of ['-1', '2.5', 'abc']) {
      const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const el = await badge(`<tg-badge count="${ruim}"></tg-badge>`);
      expect(el.count).toBe(0);
      expect(visivel(el)?.textContent).toBe('0');
      expect(aviso).toHaveBeenCalled();
      aviso.mockRestore();
    }
  });
  it('max inválido volta para 99 e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await badge('<tg-badge count="120" max="0"></tg-badge>');
    expect(el.max).toBe(99);
    expect(visivel(el)?.textContent).toBe('99+');
    expect(aviso).toHaveBeenCalled();
  });
  it('CT-38.07: label e count juntos: vale o count e há aviso', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await badge('<tg-badge label="Novo" count="3"></tg-badge>');
    expect(visivel(el)?.textContent).toBe('3');
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('label e count'));
  });
  it('mudar count depois da criação atualiza o texto visível e o lido', async () => {
    const el = await badge('<tg-badge count="1"></tg-badge>');
    el.count = 150;
    await el.updateComplete;
    expect(visivel(el)?.textContent).toBe('99+');
    expect(lido(el)?.textContent).toBe('150');
  });
});

describe('ponto e nome acessível', () => {
  it('CT-38.08: sem label, count nem accessible-label é um ponto oculto do leitor de tela', async () => {
    const el = await badge('<tg-badge></tg-badge>');
    expect(base(el).classList.contains('ponto')).toBe(true);
    expect(visivel(el)).toBeNull();
    expect(lido(el)).toBeNull();
    expect(await ariaHiddenDoHost('<tg-badge></tg-badge>')).toBe('true');
  });
  it('CT-38.09: accessible-label no ponto e no número é o que o leitor recebe, uma só vez, sem aria-label', async () => {
    const ponto = await badge('<tg-badge accessible-label="Há novidades"></tg-badge>');
    expect(lido(ponto)?.textContent).toBe('Há novidades');
    expect(await ariaHiddenDoHost('<tg-badge accessible-label="Há novidades"></tg-badge>')).toBeNull();
    const numero = await badge('<tg-badge count="3" accessible-label="3 mensagens não lidas"></tg-badge>');
    expect(visivel(numero)?.textContent).toBe('3');
    expect(visivel(numero)?.getAttribute('aria-hidden')).toBe('true');
    expect(lido(numero)?.textContent).toBe('3 mensagens não lidas');
    for (const el of [ponto, numero]) {
      expect(el.hasAttribute('aria-label')).toBe(false);
      expect(base(el).hasAttribute('aria-label')).toBe(false);
    }
  });
  it('com label, o leitor recebe o label e o texto visível fica aria-hidden', async () => {
    const el = await badge('<tg-badge label="Novo"></tg-badge>');
    expect(lido(el)?.textContent).toBe('Novo');
    expect(visivel(el)?.getAttribute('aria-hidden')).toBe('true');
  });
  it('o texto oculto não ocupa espaço no layout', async () => {
    const el = await badge('<tg-badge label="Novo"></tg-badge>');
    const r = lido(el)!.getBoundingClientRect();
    expect([r.width, r.height]).toEqual([1, 1]);
  });
});

describe('foco, eventos e hidden', () => {
  it('CT-38.12: não recebe foco por Tab, nem ao clicar, e não emite evento', async () => {
    const el = await badge('<tg-badge label="Novo"></tg-badge>');
    const antes = criar('<button>antes</button>') as HTMLButtonElement;
    const depois = criar('<button>depois</button>') as HTMLButtonElement;
    const eventos: string[] = [];
    for (const nome of ['change', 'input', 'tg-remove', 'tg-change']) el.addEventListener(nome, () => eventos.push(nome));
    antes.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
    await userEvent.click(el);
    expect(document.activeElement).not.toBe(el);
    expect(el.tabIndex).toBe(-1);
    expect(eventos).toEqual([]);
  });
  it('hidden esconde o badge', async () => {
    const el = await badge('<tg-badge label="Novo" hidden></tg-badge>');
    expect(getComputedStyle(el).display).toBe('none');
  });
});

describe('modo de alto contraste e texto ampliado', () => {
  it('CT-38.13: em forced-colors o texto e o ponto continuam visíveis (fundo Highlight, texto HighlightText)', async () => {
    await coresForcadas(true);
    try {
      const texto = await badge('<tg-badge label="Novo"></tg-badge>');
      const ponto = await badge('<tg-badge></tg-badge>');
      for (const el of [texto, ponto]) {
        const e = getComputedStyle(base(el));
        if (e.backgroundColor === 'rgba(0, 0, 0, 0)') continue; // WebKit não expõe forced-color-adjust: o teste só vale onde há emulação
        expect(e.backgroundColor).not.toBe(e.color);
      }
      expect(getComputedStyle(base(texto)).color).not.toBe(getComputedStyle(base(texto)).backgroundColor);
    } finally {
      await coresForcadas(false);
    }
  });
  it('CT-38.14: contagem de vários dígitos e texto em 200% não são cortados', async () => {
    const el = await badge('<tg-badge count="1234567" max="99999999"></tg-badge>');
    el.style.fontSize = '200%';
    const caixa = base(el);
    const texto = visivel(el)!;
    expect(getComputedStyle(caixa).overflow).toBe('visible');
    expect(texto.getBoundingClientRect().right).toBeLessThanOrEqual(caixa.getBoundingClientRect().right + 0.5);
    const grande = await badge('<tg-badge label="Novidade importante" style="font-size:200%"></tg-badge>');
    expect(visivel(grande)!.getBoundingClientRect().width).toBeLessThanOrEqual(base(grande).getBoundingClientRect().width);
  });
});
