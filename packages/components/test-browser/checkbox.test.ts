import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/checkbox.js';
import { TgCheckbox } from '../src/checkbox.js';
import { TgCheckbox as TgCheckboxDoAgregado } from '../src/index.js';

// HIST-33, CT-33.01 a CT-33.14 (parte de componente): contrato do <tg-checkbox> com formulário, validação, eventos e A11y.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
async function caixa(html: string): Promise<TgCheckbox> {
  const el = criar(html) as TgCheckbox;
  await el.updateComplete;
  return el;
}
const interno = (el: TgCheckbox) => el.shadowRoot!.querySelector('input')!;
const parte = (el: TgCheckbox, nome: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${nome}"]`);
const estado = (el: TgCheckbox, nome: string) => el.matches(`:state(${nome})`);
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('registro, Shadow DOM, padrões e foco', () => {
  it('a tag tg-checkbox é a classe TgCheckbox, com shadow root aberto e delegatesFocus, exportada pelo agregado', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    expect(customElements.get('tg-checkbox')).toBe(TgCheckbox);
    expect(TgCheckboxDoAgregado).toBe(TgCheckbox);
    expect(el.shadowRoot?.mode).toBe('open');
    expect(el.shadowRoot?.delegatesFocus).toBe(true);
  });
  it('padrões do contrato', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    expect([el.checked, el.indeterminate, el.required, el.disabled, el.invalid, el.labelHidden]).toEqual([false, false, false, false, false, false]);
    expect([el.value, el.name, el.hint, el.errorMessage, el.accessibleDescription]).toEqual(['on', '', '', '', '']);
  });
  it('CT-33.11: o controle é um <input type="checkbox"> nativo e o rótulo está ligado a ele', async () => {
    const el = await caixa('<tg-checkbox label="Aceito os termos"></tg-checkbox>');
    expect(interno(el).type).toBe('checkbox');
    expect(interno(el).labels?.[0]).toBe(parte(el, 'label'));
    expect(parte(el, 'label')!.textContent).toContain('Aceito os termos');
    el.focus();
    expect(el.shadowRoot!.activeElement).toBe(interno(el));
  });
  it('CT-33.06: sem rótulo, avisa em desenvolvimento', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await caixa('<tg-checkbox></tg-checkbox>');
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('sem label'))).toBe(true);
  });
});

describe('formulário', () => {
  function formulario(html: string): { form: HTMLFormElement; el: TgCheckbox } {
    const form = criar(`<form>${html}</form>`) as HTMLFormElement;
    return { form, el: form.querySelector('tg-checkbox') as TgCheckbox };
  }
  it('CT-33.01: marcado envia name=value no FormData', async () => {
    const { form, el } = formulario('<tg-checkbox name="termos" value="sim" checked label="Aceito"></tg-checkbox>');
    await el.updateComplete;
    expect(new FormData(form).get('termos')).toBe('sim');
  });
  it('desmarcado não envia nada, e o valor padrão é "on"', async () => {
    const { form, el } = formulario('<tg-checkbox name="termos" label="Aceito"></tg-checkbox>');
    await el.updateComplete;
    expect(new FormData(form).has('termos')).toBe(false);
    el.checked = true;
    await el.updateComplete;
    expect(new FormData(form).get('termos')).toBe('on');
  });
  it('CT-33.03: desabilitado não envia e o clique não muda o estado', async () => {
    const { form, el } = formulario('<tg-checkbox name="x" checked disabled label="Aceito"></tg-checkbox>');
    await el.updateComplete;
    expect(new FormData(form).has('x')).toBe(false);
    interno(el).click();
    expect(el.checked).toBe(true);
  });
  it('<fieldset disabled> desabilita o campo', async () => {
    const form = criar('<form><fieldset disabled><tg-checkbox name="x" label="Aceito"></tg-checkbox></fieldset></form>');
    const el = form.querySelector('tg-checkbox') as TgCheckbox;
    await el.updateComplete;
    expect(interno(el).disabled).toBe(true);
    expect(el.matches(':disabled')).toBe(true);
  });
  it('reset volta ao atributo checked; o estado alterado pelo usuário é descartado', async () => {
    const { form, el } = formulario('<tg-checkbox name="t" checked label="Aceito"></tg-checkbox>');
    await el.updateComplete;
    interno(el).click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    form.reset();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(new FormData(form).get('t')).toBe('on');
  });
  it('o clique no rótulo alterna o campo e o estado CSS checked acompanha', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    expect(estado(el, 'checked')).toBe(false);
    parte(el, 'label')!.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(estado(el, 'checked')).toBe(true);
    el.checked = false;
    await el.updateComplete;
    expect(estado(el, 'checked')).toBe(false);
  });
});

describe('validação', () => {
  it('CT-33.02: required desmarcado é inválido (valueMissing); marcado, válido', async () => {
    const el = await caixa('<tg-checkbox required label="Aceito"></tg-checkbox>');
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    el.checked = true;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });
  it('o rótulo mostra "obrigatório" como texto com required', async () => {
    const el = await caixa('<tg-checkbox required label="Aceito"></tg-checkbox>');
    expect(parte(el, 'label')!.textContent).toMatch(/\((obrigatório|required|obligatorio)\)/);
  });
  it('o erro só aparece depois da interação; invalid força o erro com o ícone e o texto', async () => {
    const el = await caixa('<tg-checkbox required label="Aceito"></tg-checkbox>');
    expect(parte(el, 'error')).toBeNull();
    expect(estado(el, 'invalid')).toBe(true);
    expect(estado(el, 'user-invalid')).toBe(false);
    interno(el).dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(estado(el, 'user-invalid')).toBe(true);
    expect(parte(el, 'error')).not.toBeNull();
    const forcado = await caixa('<tg-checkbox label="Aceito" invalid error-message="Aceite os termos"></tg-checkbox>');
    expect(parte(forcado, 'error')!.textContent).toContain('Aceite os termos');
    expect(parte(forcado, 'error')!.querySelector('tg-icon')).not.toBeNull();
    expect(interno(forcado).getAttribute('aria-describedby')).toContain('erro');
  });
  it('setCustomValidity vira customError e limpa com texto vazio', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    el.setCustomValidity('Não pode');
    expect(el.validity.customError).toBe(true);
    expect(el.validationMessage).toBe('Não pode');
    el.setCustomValidity('');
    expect(el.checkValidity()).toBe(true);
  });
});

describe('misto (indeterminate)', () => {
  it('CT-33.04: indeterminate liga o estado no <input> (o leitor anuncia "misto"), troca a marca por minus e o clique o desliga', async () => {
    const el = await caixa('<tg-checkbox label="Todos" indeterminate></tg-checkbox>');
    expect(interno(el).indeterminate).toBe(true);
    expect(estado(el, 'indeterminate')).toBe(true);
    expect(el.shadowRoot!.querySelector('tg-icon')!.getAttribute('name')).toBe('minus');
    interno(el).click();
    await el.updateComplete;
    expect(el.indeterminate).toBe(false);
    expect(interno(el).indeterminate).toBe(false);
    expect(el.checked).toBe(true);
    expect(el.shadowRoot!.querySelector('tg-icon')!.getAttribute('name')).toBe('check');
  });
  it('CT-33.05: indeterminate sem filhos avisa em desenvolvimento; com filhos, não', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await caixa('<tg-checkbox label="Sozinho" indeterminate></tg-checkbox>');
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('indeterminate'))).toBe(true);
    aviso.mockClear();
    const grupo = criar(
      '<fieldset><legend>Sabores</legend><tg-checkbox label="Todos" indeterminate></tg-checkbox><tg-checkbox label="Chocolate" checked></tg-checkbox></fieldset>',
    );
    await (grupo.querySelector('tg-checkbox') as TgCheckbox).updateComplete;
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('indeterminate'))).toBe(false);
  });
});

describe('eventos e teclado', () => {
  function contar(el: HTMLElement) {
    const eventos: string[] = [];
    for (const nome of ['input', 'change', 'tg-change', 'tg-input']) el.addEventListener(nome, () => eventos.push(nome));
    return eventos;
  }
  it('CT-33.09: um clique no <input> dispara um input e um change no host, e nenhum evento tg-*', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    const eventos = contar(el);
    interno(el).click();
    await el.updateComplete;
    expect(eventos).toEqual(['input', 'change']);
  });
  it('um clique no rótulo dispara um input e um change (não dois pares)', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    const eventos = contar(el);
    parte(el, 'label')!.click();
    await el.updateComplete;
    expect(eventos).toEqual(['input', 'change']);
  });
  it('o host já tem o novo estado quando o ouvinte do input roda', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    let visto: boolean | undefined;
    el.addEventListener('input', () => (visto = el.checked));
    interno(el).click();
    expect(visto).toBe(true);
  });
  it('alterar por código não dispara evento', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    const eventos = contar(el);
    el.checked = true;
    el.indeterminate = true;
    await el.updateComplete;
    expect(eventos).toEqual([]);
  });
  it('CT-33.13: Espaço alterna e Enter não alterna', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    el.focus();
    await userEvent.keyboard('{Enter}');
    expect(el.checked).toBe(false);
    await userEvent.keyboard(' ');
    expect(el.checked).toBe(true);
  });
});

describe('área de clique e rótulo oculto', () => {
  it('CT-33.07: o rótulo inteiro é área de clique com pelo menos 24 px de altura', async () => {
    const el = await caixa('<tg-checkbox label="Aceito"></tg-checkbox>');
    const retangulo = parte(el, 'label')!.getBoundingClientRect();
    expect(retangulo.height).toBeGreaterThanOrEqual(24);
    expect(parte(el, 'control')!.getBoundingClientRect().width).toBe(20);
  });
  it('label-hidden esconde só visualmente (continua no nome acessível), nunca display:none', async () => {
    const el = await caixa('<tg-checkbox label="Selecionar linha 1" label-hidden></tg-checkbox>');
    const estilo = getComputedStyle(parte(el, 'label')!);
    expect(estilo.display).not.toBe('none');
    expect(estilo.visibility).not.toBe('hidden');
    expect(interno(el).labels?.[0]?.textContent).toContain('Selecionar linha 1');
  });
});
