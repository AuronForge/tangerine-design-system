import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands as comandos, userEvent } from 'vitest/browser';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import '../src/chip.js';
import { TgChip } from '../src/chip.js';
import { TgChip as TgChipDoAgregado } from '../src/index.js';
import { limparMensagensGlobais, setTangerineMessages } from '../src/mensagens/mensagens.js';

// HIST-39: contrato do <tg-chip> (DA-49): três modos, eventos, desabilitado, textos do catálogo e avisos de desenvolvimento.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
// Comando do vitest.config.mjs (roda no Node e emula `forced-colors`).
const coresForcadas = (ativo: boolean): Promise<void> => (comandos as unknown as Record<string, (a: boolean) => Promise<void>>)['coresForcadas']!(ativo);
async function chip(html: string): Promise<TgChip> {
  const el = criar(html) as TgChip;
  await el.updateComplete;
  return el;
}
const base = (el: TgChip) => el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;
const remover = (el: TgChip) => el.shadowRoot!.querySelector<HTMLButtonElement>('[part="remove"]');
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('lang');
  limparMensagensGlobais();
  vi.restoreAllMocks();
});

describe('registro, padrões e atributos', () => {
  it('a tag tg-chip é a classe TgChip, com shadow root aberto, exportada pelo agregado', async () => {
    const el = await chip('<tg-chip label="Design"></tg-chip>');
    expect(customElements.get('tg-chip')).toBe(TgChip);
    expect(TgChipDoAgregado).toBe(TgChip);
    expect(el.shadowRoot?.mode).toBe('open');
  });
  it('padrões do contrato: outlined, md, sem modo, sem seleção', async () => {
    const el = await chip('<tg-chip label="Design"></tg-chip>');
    expect([el.variant, el.size]).toEqual(['outlined', 'md']);
    expect([el.selectable, el.selected, el.removable, el.disabled]).toEqual([false, false, false, false]);
    expect(el.getAttribute('variant')).toBe('outlined');
  });
  it('valor inválido de variant e size cai no padrão e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await chip('<tg-chip label="Design" variant="x" size="y"></tg-chip>');
    expect([el.variant, el.size]).toEqual(['outlined', 'md']);
    expect(aviso.mock.calls.map((c) => String(c[0]))).toEqual(
      expect.arrayContaining([expect.stringContaining('<tg-chip> variant="x"'), expect.stringContaining('<tg-chip> size="y"')]),
    );
  });
  it('sem label avisa uma vez em desenvolvimento', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await chip('<tg-chip></tg-chip>');
    expect(aviso.mock.calls.filter((c) => String(c[0]).includes('sem label'))).toHaveLength(1);
  });
  it('selectable com removable vale removable e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await chip('<tg-chip label="Design" selectable removable></tg-chip>');
    expect(remover(el)).not.toBeNull();
    expect(base(el).tagName).toBe('SPAN');
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('selectable e removable'))).toBe(true);
  });
});

describe('modo estático', () => {
  it('só exibe: um span sem botão, sem tabindex, e não recebe foco', async () => {
    const el = await chip('<tg-chip label="Design"></tg-chip>');
    expect(base(el).tagName).toBe('SPAN');
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
    expect(base(el).hasAttribute('tabindex')).toBe(false);
    expect(el.shadowRoot!.querySelector('[part="label"]')!.textContent).toBe('Design');
    el.focus();
    expect(document.activeElement).not.toBe(el);
  });
  it('desabilitado só muda a aparência (aria-disabled), sem botão', async () => {
    const el = await chip('<tg-chip label="Design" disabled></tg-chip>');
    expect(base(el).getAttribute('aria-disabled')).toBe('true');
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
  });
});

describe('modo de seleção', () => {
  it('o chip é um <button type="button"> com aria-pressed igual a selected', async () => {
    const el = await chip('<tg-chip label="Design" selectable></tg-chip>');
    const botao = base(el) as HTMLButtonElement;
    expect(botao.tagName).toBe('BUTTON');
    expect(botao.type).toBe('button');
    expect(botao.getAttribute('aria-pressed')).toBe('false');
    el.selected = true;
    await el.updateComplete;
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    expect(el.hasAttribute('selected')).toBe(true);
  });
  it('clicar alterna selected e dispara change no host (bubbles, sem composed) uma vez', async () => {
    const el = await chip('<tg-chip label="Design" selectable></tg-chip>');
    const eventos: Event[] = [];
    document.body.addEventListener('change', (e) => eventos.push(e), { once: true });
    const noHost: Event[] = [];
    el.addEventListener('change', (e) => noHost.push(e));
    base(el).click();
    await el.updateComplete;
    expect(el.selected).toBe(true);
    expect(noHost).toHaveLength(1);
    expect(noHost[0]!.bubbles).toBe(true);
    expect(noHost[0]!.composed).toBe(false);
    expect(eventos).toHaveLength(1);
    base(el).click();
    await el.updateComplete;
    expect(el.selected).toBe(false);
    expect(noHost).toHaveLength(2);
  });
  it('Tab leva o foco ao chip e Enter e Espaço alternam', async () => {
    const el = await chip('<tg-chip label="Design" selectable></tg-chip>');
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(base(el));
    await userEvent.keyboard('{Enter}');
    expect(el.selected).toBe(true);
    await userEvent.keyboard(' ');
    expect(el.selected).toBe(false);
  });
  it('selected por código muda o estado sem disparar evento', async () => {
    const el = await chip('<tg-chip label="Design" selectable></tg-chip>');
    const aoMudar = vi.fn();
    el.addEventListener('change', aoMudar);
    el.selected = true;
    await el.updateComplete;
    expect(aoMudar).not.toHaveBeenCalled();
  });
  it('desabilitado: o botão fica desabilitado, sai da ordem de foco e o clique não alterna', async () => {
    const el = await chip('<tg-chip label="Design" selectable disabled></tg-chip>');
    expect((base(el) as HTMLButtonElement).disabled).toBe(true);
    const aoMudar = vi.fn();
    el.addEventListener('change', aoMudar);
    base(el).click();
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBeNull();
    expect(el.selected).toBe(false);
    expect(aoMudar).not.toHaveBeenCalled();
  });
  it('dentro de um formulário, o chip não envia nem reinicia o formulário', async () => {
    const form = criar('<form><tg-chip label="Design" selectable></tg-chip><button type="submit">Enviar</button></form>') as HTMLFormElement;
    const el = form.querySelector('tg-chip') as TgChip;
    await el.updateComplete;
    const aoEnviar = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener('submit', aoEnviar);
    base(el).click();
    expect(aoEnviar).not.toHaveBeenCalled();
    expect(new FormData(form).has('Design')).toBe(false);
  });
});

describe('modo de remoção', () => {
  it('o rótulo é estático e o botão de remoção traz o nome do catálogo com o rótulo', async () => {
    document.documentElement.lang = 'pt-BR';
    const el = await chip('<tg-chip label="Design" removable></tg-chip>');
    expect(base(el).tagName).toBe('SPAN');
    expect(el.shadowRoot!.querySelectorAll('button')).toHaveLength(1);
    expect(remover(el)!.getAttribute('aria-label')).toBe('Remover Design');
    expect(remover(el)!.type).toBe('button');
    expect(remover(el)!.querySelector('tg-icon')!.getAttribute('name')).toBe('xmark');
    expect(remover(el)!.querySelector('tg-icon')!.getAttribute('aria-hidden')).toBe('true');
  });
  it('o nome do botão segue o idioma da página e o setTangerineMessages', async () => {
    document.documentElement.lang = 'en';
    const en = await chip('<tg-chip label="Design" removable></tg-chip>');
    expect(remover(en)!.getAttribute('aria-label')).toBe('Remove Design');
    document.documentElement.lang = 'es';
    const es = await chip('<tg-chip label="Diseño" removable></tg-chip>');
    expect(remover(es)!.getAttribute('aria-label')).toBe('Quitar Diseño');
    setTangerineMessages('es', { chip: { remove: (label: string) => `Tirar ${label}` } });
    await es.updateComplete;
    expect(remover(es)!.getAttribute('aria-label')).toBe('Tirar Diseño');
  });
  it('a área de toque do botão de remoção tem pelo menos 24 px', async () => {
    const el = await chip('<tg-chip label="Design" removable></tg-chip>');
    const caixa = remover(el)!.getBoundingClientRect();
    expect(caixa.width).toBeGreaterThanOrEqual(24);
    expect(caixa.height).toBeGreaterThanOrEqual(24);
  });
  it('selecionado mostra o check decorativo antes do rótulo, sem mudar o tamanho do chip', async () => {
    // Com os tokens carregados, a borda existe nos dois estados; sem eles a borda some e a medida não vale.
    const tokens = document.createElement('style');
    tokens.textContent = tokensCss;
    document.head.append(tokens);
    for (const variante of ['outlined', 'filled']) {
      const el = await chip(`<tg-chip label="Design" variant="${variante}" selectable></tg-chip>`);
      const base = el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
      const marca = () => base.querySelector('.marca')!;
      expect(marca().querySelector('tg-icon'), variante).toBeNull();
      await document.fonts.ready;
      const antes = el.getBoundingClientRect();
      el.selected = true;
      await el.updateComplete;
      const icone = marca().querySelector('tg-icon');
      expect(icone?.getAttribute('name'), variante).toBe('check');
      expect(marca().getAttribute('aria-hidden')).toBe('true');
      const depois = el.getBoundingClientRect();
      expect([depois.width, depois.height], variante).toEqual([antes.width, antes.height]);
      expect(base.getAttribute('aria-label')).toBeNull();
    }
    tokens.remove();
  });
  it('a altura do chip é de 32 px em md e de 24 px em sm, também no modo de remoção', async () => {
    for (const [tamanho, altura] of [['md', 32], ['sm', 24]] as const) {
      for (const modo of ['', 'selectable', 'removable']) {
        const el = await chip(`<tg-chip label="Design" size="${tamanho}" ${modo}></tg-chip>`);
        expect(el.getBoundingClientRect().height, `${tamanho} ${modo}`).toBe(altura);
      }
    }
  });
  it('forced-colors: o selecionado desliga o ajuste automático e o texto não some sobre o fundo', async (contexto) => {
    // O WebKit não expõe `forced-color-adjust` no estilo computado: o caso só vale nos motores que o suportam.
    if (!CSS.supports('forced-color-adjust', 'none') || !('forcedColorAdjust' in document.body.style)) return contexto.skip();
    await coresForcadas(true);
    try {
      for (const variante of ['outlined', 'filled']) {
        const el = await chip(`<tg-chip label="Design" variant="${variante}" selectable selected></tg-chip>`);
        const base = el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
        const estilo = getComputedStyle(base);
        expect(estilo.forcedColorAdjust, variante).toBe('none');
        expect(estilo.color, variante).not.toBe(estilo.backgroundColor);
        const icone = base.querySelector<HTMLElement>('.marca tg-icon')!;
        expect(getComputedStyle(icone).color, `${variante}: o check usa a cor do texto`).toBe(estilo.color);
      }
    } finally {
      await coresForcadas(false);
    }
  });
  it('tg-remove dispara uma vez por ativação, com bubbles e composed, sem detail e não cancelável, e o chip fica no DOM', async () => {
    const el = await chip('<tg-chip label="Design" removable></tg-chip>');
    const eventos: CustomEvent[] = [];
    document.body.addEventListener('tg-remove', (e) => eventos.push(e as CustomEvent), { once: true });
    const noHost: Event[] = [];
    el.addEventListener('tg-remove', (e) => noHost.push(e));
    remover(el)!.click();
    expect(noHost).toHaveLength(1);
    expect(noHost[0]!.bubbles).toBe(true);
    expect(noHost[0]!.composed).toBe(true);
    expect(noHost[0]!.cancelable).toBe(false);
    expect((noHost[0] as CustomEvent).detail ?? null).toBeNull();
    expect(eventos).toHaveLength(1);
    expect(el.isConnected).toBe(true);
  });
  it('Tab chega ao botão de remoção e Enter e Espaço o ativam uma vez cada', async () => {
    const el = await chip('<tg-chip label="Design" removable></tg-chip>');
    const aoRemover = vi.fn();
    el.addEventListener('tg-remove', aoRemover);
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(remover(el));
    await userEvent.keyboard('{Enter}');
    expect(aoRemover).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(aoRemover).toHaveBeenCalledTimes(2);
  });
  it('desabilitado: o botão de remoção fica desabilitado e não dispara tg-remove', async () => {
    const el = await chip('<tg-chip label="Design" removable disabled></tg-chip>');
    const aoRemover = vi.fn();
    el.addEventListener('tg-remove', aoRemover);
    expect(remover(el)!.disabled).toBe(true);
    remover(el)!.click();
    expect(aoRemover).not.toHaveBeenCalled();
  });
  it('o produto remove o chip e escolhe o próximo foco', async () => {
    const lista = criar('<div><tg-chip label="A" removable></tg-chip><tg-chip label="B" removable></tg-chip></div>');
    const [a, b] = [...lista.querySelectorAll<TgChip>('tg-chip')] as [TgChip, TgChip];
    await Promise.all([a.updateComplete, b.updateComplete]);
    lista.addEventListener('tg-remove', (e) => {
      const proximo = (e.target as HTMLElement).nextElementSibling as TgChip | null;
      (e.target as HTMLElement).remove();
      proximo?.shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!.focus();
    });
    remover(a)!.click();
    expect(lista.querySelectorAll('tg-chip')).toHaveLength(1);
    expect(b.shadowRoot!.activeElement).toBe(remover(b));
  });
});
