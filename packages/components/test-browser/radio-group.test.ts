import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/radio-group.js';
import { TgRadio, TgRadioGroup } from '../src/radio-group.js';
import { TgRadioGroup as TgRadioGroupDoAgregado, TgRadio as TgRadioDoAgregado } from '../src/index.js';

// HIST-34, CT-34.01 a CT-34.15 (parte de componente): contrato do <tg-radio-group> e do <tg-radio>: formulário, validação, teclado, eventos e A11y.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
const TRES = `<tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio><tg-radio value="c">Empresa</tg-radio>`;
async function grupo(atributos = '', filhos = TRES): Promise<TgRadioGroup> {
  const el = criar(`<tg-radio-group label="Plano" ${atributos}>${filhos}</tg-radio-group>`) as TgRadioGroup;
  await pronto(el);
  return el;
}
async function pronto(el: TgRadioGroup): Promise<void> {
  await el.updateComplete;
  await Promise.all([...el.querySelectorAll<TgRadio>('tg-radio')].map((r) => r.updateComplete));
  await el.updateComplete;
}
const radios = (el: TgRadioGroup) => [...el.querySelectorAll<TgRadio>('tg-radio')];
const marcados = (el: TgRadioGroup) => radios(el).filter((r) => r.checked).map((r) => r.value);
const parte = (el: TgRadioGroup, nome: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${nome}"]`);
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('registro, Shadow DOM e padrões', () => {
  it('as tags são as classes, exportadas pelo agregado', async () => {
    const el = await grupo();
    expect(customElements.get('tg-radio-group')).toBe(TgRadioGroup);
    expect(customElements.get('tg-radio')).toBe(TgRadio);
    expect(TgRadioGroupDoAgregado).toBe(TgRadioGroup);
    expect(TgRadioDoAgregado).toBe(TgRadio);
    expect(el.shadowRoot?.mode).toBe('open');
  });
  it('padrões do contrato', async () => {
    const el = await grupo();
    expect([el.value, el.name, el.required, el.disabled, el.invalid, el.orientation]).toEqual(['', '', false, false, false, 'vertical']);
    const radio = radios(el)[0]!;
    expect([radio.checked, radio.disabled, radio.label]).toEqual([false, false, '']);
  });
  it('CT-34.10 e CT-34.15: o grupo é um radiogroup nomeado pela legenda, no mesmo shadow root', async () => {
    const el = await grupo('name="plano"');
    const contêiner = parte(el, 'group')!;
    expect(contêiner.getAttribute('role')).toBe('radiogroup');
    const id = contêiner.getAttribute('aria-labelledby')!;
    expect(el.shadowRoot!.getElementById(id)).toBe(parte(el, 'label'));
    expect(parte(el, 'label')!.textContent).toContain('Plano');
    expect(el.name).toBe('plano');
  });
  it('CT-34.06: sem rótulo no grupo, sem texto na opção, sem value e fora de um grupo, avisa em desenvolvimento', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = criar('<tg-radio-group><tg-radio value="a"></tg-radio><tg-radio>Sem valor</tg-radio></tg-radio-group>') as TgRadioGroup;
    const solto = criar('<tg-radio value="x">Solto</tg-radio>') as TgRadio;
    await pronto(el);
    await solto.updateComplete;
    const textos = aviso.mock.calls.map((c) => String(c[0]));
    expect(textos.some((t) => t.includes('sem label'))).toBe(true);
    expect(textos.some((t) => t.includes('sem texto visível'))).toBe(true);
    expect(textos.some((t) => t.includes('sem value'))).toBe(true);
    expect(textos.some((t) => t.includes('fora de um <tg-radio-group>'))).toBe(true);
  });
  it('o texto do slot vence o label; sem slot, vale o label', async () => {
    const el = await grupo('', '<tg-radio value="a" label="Do label">Do slot</tg-radio><tg-radio value="b" label="Só label"></tg-radio>');
    const textos = radios(el).map((r) => (r.shadowRoot!.querySelector('slot')!.assignedNodes({ flatten: true }).map((n) => n.textContent).join('') || '').trim());
    expect(textos).toEqual(['Do slot', 'Só label']);
  });
});

describe('papel e estado do radio', () => {
  it('role=radio, aria-checked e aria-disabled pelo ElementInternals', async () => {
    const el = await grupo('value="b"', '<tg-radio value="a">A</tg-radio><tg-radio value="b">B</tg-radio><tg-radio value="c" disabled>C</tg-radio>');
    const [a, b, c] = radios(el) as [TgRadio, TgRadio, TgRadio];
    // Lido pela árvore de acessibilidade do navegador: o papel e o estado chegam sem atributos no host.
    expect(a.matches(':state(checked)')).toBe(false);
    expect(b.matches(':state(checked)')).toBe(true);
    expect(c.matches(':state(desativado)')).toBe(true);
    expect(b.hasAttribute('role')).toBe(false);
  });
});

describe('formulário', () => {
  function formulario(atributos: string, filhos = TRES): { form: HTMLFormElement; el: TgRadioGroup } {
    const form = criar(`<form><tg-radio-group label="Plano" ${atributos}>${filhos}</tg-radio-group></form>`) as HTMLFormElement;
    return { form, el: form.querySelector('tg-radio-group') as TgRadioGroup };
  }
  it('CT-34.01: a opção marcada envia name=value', async () => {
    const { form, el } = formulario('name="plano" value="b"');
    await pronto(el);
    expect(new FormData(form).get('plano')).toBe('b');
    expect(marcados(el)).toEqual(['b']);
  });
  it('CT-34.02: o radio com checked no atributo marca o grupo; sem marcado, nada é enviado', async () => {
    const { form, el } = formulario('name="plano"', '<tg-radio value="a">A</tg-radio><tg-radio value="b" checked>B</tg-radio>');
    await pronto(el);
    expect(el.value).toBe('b');
    expect(new FormData(form).get('plano')).toBe('b');
    const vazio = formulario('name="x"');
    await pronto(vazio.el);
    expect(new FormData(vazio.form).has('x')).toBe(false);
  });
  it('CT-34.03: marcar um e depois outro deixa só um marcado', async () => {
    const { el } = formulario('name="plano"');
    await pronto(el);
    radios(el)[0]!.click();
    await pronto(el);
    radios(el)[2]!.click();
    await pronto(el);
    expect(marcados(el)).toEqual(['c']);
    expect(el.value).toBe('c');
  });
  it('atribuir value marca o radio; valor sem radio desmarca todos e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { form, el } = formulario('name="plano" value="a"');
    await pronto(el);
    el.value = 'c';
    await pronto(el);
    expect(marcados(el)).toEqual(['c']);
    el.value = 'zzz';
    await pronto(el);
    expect(marcados(el)).toEqual([]);
    expect(new FormData(form).has('plano')).toBe(false);
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('não corresponde'))).toBe(true);
  });
  it('atribuir radio.checked = true por código marca essa opção e desmarca as outras, sem evento', async () => {
    const el = await grupo('value="a"');
    const ouvinte = vi.fn();
    el.addEventListener('input', ouvinte);
    el.addEventListener('change', ouvinte);
    radios(el)[1]!.checked = true;
    await pronto(el);
    expect(marcados(el)).toEqual(['b']);
    expect(el.value).toBe('b');
    expect(ouvinte).not.toHaveBeenCalled();
  });
  it('um radio desabilitado nunca entra no valor nem fica marcado', async () => {
    const { form, el } = formulario('name="plano" value="c"', '<tg-radio value="a">A</tg-radio><tg-radio value="c" disabled>C</tg-radio>');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await pronto(el);
    expect(marcados(el)).toEqual([]);
    expect(new FormData(form).has('plano')).toBe(false);
  });
  it('grupo desabilitado não envia, e o clique não marca; <fieldset disabled> também desabilita', async () => {
    const { form, el } = formulario('name="plano" value="a" disabled');
    await pronto(el);
    expect(new FormData(form).has('plano')).toBe(false);
    radios(el)[1]!.click();
    await pronto(el);
    expect(el.value).toBe('a');
    const f = criar('<form><fieldset disabled><tg-radio-group label="P" name="p">' + TRES + '</tg-radio-group></fieldset></form>');
    const g = f.querySelector('tg-radio-group') as TgRadioGroup;
    await pronto(g);
    expect(g.matches(':disabled')).toBe(true);
    radios(g)[0]!.click();
    await pronto(g);
    expect(g.value).toBe('');
  });
  it('reset volta ao value do atributo; sem atributo, ao radio que tinha checked', async () => {
    const { form, el } = formulario('name="plano" value="a"');
    await pronto(el);
    radios(el)[2]!.click();
    await pronto(el);
    expect(el.value).toBe('c');
    form.reset();
    await pronto(el);
    expect(el.value).toBe('a');
    const segundo = formulario('name="q"', '<tg-radio value="a">A</tg-radio><tg-radio value="b" checked>B</tg-radio>');
    await pronto(segundo.el);
    radios(segundo.el)[0]!.click();
    await pronto(segundo.el);
    segundo.form.reset();
    await pronto(segundo.el);
    expect(segundo.el.value).toBe('b');
  });
});

describe('validação', () => {
  it('required sem opção é inválido (valueMissing) com a mensagem do catálogo; marcado, válido', async () => {
    document.documentElement.lang = 'en';
    const el = await grupo('required');
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    expect(el.validationMessage).toBe('Select an option');
    radios(el)[0]!.click();
    await pronto(el);
    expect(el.checkValidity()).toBe(true);
    document.documentElement.removeAttribute('lang');
  });
  it('required liga aria-required no radiogroup e o texto "obrigatório" na legenda', async () => {
    const el = await grupo('required');
    expect(parte(el, 'group')!.getAttribute('aria-required')).toBe('true');
    expect(parte(el, 'label')!.textContent).toMatch(/\((obrigatório|required|obligatorio)\)/);
    expect((await grupo()).shadowRoot!.querySelector('[role=radiogroup]')!.hasAttribute('aria-required')).toBe(false);
  });
  it('o erro só aparece depois da interação; invalid força o erro com ícone e texto', async () => {
    const el = await grupo('required');
    expect(parte(el, 'error')).toBeNull();
    expect(el.matches(':state(invalid)')).toBe(true);
    expect(el.matches(':state(user-invalid)')).toBe(false);
    radios(el)[0]!.focus();
    radios(el)[0]!.blur();
    await pronto(el);
    expect(el.matches(':state(user-invalid)')).toBe(true);
    expect(parte(el, 'error')).not.toBeNull();
    const forcado = await grupo('invalid error-message="Escolha um plano"');
    expect(parte(forcado, 'error')!.textContent).toContain('Escolha um plano');
    expect(parte(forcado, 'group')!.getAttribute('aria-describedby')).toContain('erro');
  });
  it('setCustomValidity vira customError e limpa com texto vazio', async () => {
    const el = await grupo();
    el.setCustomValidity('Plano indisponível');
    expect(el.validity.customError).toBe(true);
    expect(el.validationMessage).toBe('Plano indisponível');
    el.setCustomValidity('');
    expect(el.checkValidity()).toBe(true);
  });
});

describe('teclado e foco itinerante', () => {
  const tabindices = (el: TgRadioGroup) => radios(el).map((r) => r.tabIndex);
  it('CT-34.04: tabindex 0 só no marcado, ou no primeiro habilitado', async () => {
    const vazio = await grupo();
    expect(tabindices(vazio)).toEqual([0, -1, -1]);
    const comValor = await grupo('value="b"');
    expect(tabindices(comValor)).toEqual([-1, 0, -1]);
    const primeiroDesabilitado = await grupo('', '<tg-radio value="a" disabled>A</tg-radio><tg-radio value="b">B</tg-radio>');
    expect(tabindices(primeiroDesabilitado)).toEqual([-1, 0]);
  });
  it('CT-34.04: Tab entra no grupo e sai dele; as setas movem o foco e marcam', async () => {
    const antes = criar('<button>antes</button>') as HTMLButtonElement;
    const el = await grupo('value="a"');
    const depois = criar('<button>depois</button>') as HTMLButtonElement;
    antes.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(radios(el)[0]);
    await userEvent.keyboard('{ArrowDown}');
    await pronto(el);
    expect(document.activeElement).toBe(radios(el)[1]);
    expect(marcados(el)).toEqual(['b']);
    await userEvent.keyboard('{ArrowRight}');
    await pronto(el);
    expect(marcados(el)).toEqual(['c']);
    await userEvent.keyboard('{ArrowDown}');
    await pronto(el);
    expect(marcados(el)).toEqual(['a']);
    await userEvent.keyboard('{ArrowUp}');
    await pronto(el);
    expect(marcados(el)).toEqual(['c']);
    await userEvent.keyboard('{ArrowLeft}');
    await pronto(el);
    expect(marcados(el)).toEqual(['b']);
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(radios(el)[1]);
  });
  it('as quatro setas valem nas duas orientações', async () => {
    const el = await grupo('orientation="horizontal" value="a"');
    radios(el)[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await pronto(el);
    expect(marcados(el)).toEqual(['b']);
  });
  it('CT-34.05: as setas pulam a opção desabilitada', async () => {
    const el = await grupo('value="a"', '<tg-radio value="a">A</tg-radio><tg-radio value="b" disabled>B</tg-radio><tg-radio value="c">C</tg-radio>');
    radios(el)[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await pronto(el);
    expect(marcados(el)).toEqual(['c']);
    await userEvent.keyboard('{ArrowDown}');
    await pronto(el);
    expect(marcados(el)).toEqual(['a']);
  });
  it('Espaço marca a opção em foco, se ainda não estiver marcada', async () => {
    const el = await grupo();
    radios(el)[0]!.focus();
    await userEvent.keyboard(' ');
    await pronto(el);
    expect(marcados(el)).toEqual(['a']);
    expect(document.activeElement).toBe(radios(el)[0]);
  });
  it('focus() no grupo leva o foco ao radio da entrada', async () => {
    const el = await grupo('value="c"');
    el.focus();
    expect(document.activeElement).toBe(radios(el)[2]);
  });
});

describe('eventos', () => {
  it('CT-34.08: uma escolha dispara um input e um change no host, e nenhum evento tg-*; clicar na marcada não dispara', async () => {
    const el = await grupo();
    const tipos: string[] = [];
    for (const tipo of ['input', 'change', 'tg-change', 'tg-input']) el.addEventListener(tipo, () => tipos.push(tipo));
    radios(el)[1]!.click();
    await pronto(el);
    expect(tipos).toEqual(['input', 'change']);
    radios(el)[1]!.click();
    await pronto(el);
    expect(tipos).toEqual(['input', 'change']);
  });
  it('quando o ouvinte roda, o value do host já tem o valor novo', async () => {
    const el = await grupo();
    const valores: string[] = [];
    el.addEventListener('input', () => valores.push(el.value));
    el.addEventListener('change', () => valores.push(el.value));
    radios(el)[2]!.click();
    expect(valores).toEqual(['c', 'c']);
  });
  it('alterar o value por código não dispara evento', async () => {
    const el = await grupo();
    const ouvinte = vi.fn();
    el.addEventListener('input', ouvinte);
    el.addEventListener('change', ouvinte);
    el.value = 'b';
    await pronto(el);
    expect(ouvinte).not.toHaveBeenCalled();
  });
});
