import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/switch.js';
import { TgSwitch } from '../src/switch.js';
import { TgSwitch as TgSwitchDoAgregado } from '../src/index.js';

// HIST-35, CT-35.01 a CT-35.10 (parte de componente): contrato do <tg-switch> com formulário, teclado, eventos e A11y.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
async function interruptor(html: string): Promise<TgSwitch> {
  const el = criar(html) as TgSwitch;
  await el.updateComplete;
  return el;
}
const interno = (el: TgSwitch) => el.shadowRoot!.querySelector('input')!;
const parte = (el: TgSwitch, nome: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${nome}"]`);
const estado = (el: TgSwitch, nome: string) => el.matches(`:state(${nome})`);
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
});

describe('registro, Shadow DOM, padrões e foco', () => {
  it('a tag tg-switch é a classe TgSwitch, com shadow root aberto e delegatesFocus, exportada pelo agregado', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    expect(customElements.get('tg-switch')).toBe(TgSwitch);
    expect(TgSwitchDoAgregado).toBe(TgSwitch);
    expect(el.shadowRoot?.mode).toBe('open');
    expect(el.shadowRoot?.delegatesFocus).toBe(true);
  });
  it('padrões do contrato, sem required, invalid nem errorMessage', async () => {
    const el = (await interruptor('<tg-switch label="Notificações"></tg-switch>')) as TgSwitch & Record<string, unknown>;
    expect([el.checked, el.disabled, el.labelHidden]).toEqual([false, false, false]);
    expect([el.value, el.name, el.hint, el.accessibleDescription]).toEqual(['on', '', '', '']);
    expect('required' in el || 'invalid' in el || 'errorMessage' in el).toBe(false);
  });
  it('CT-35.01: o controle é <input type="checkbox" role="switch"> com aria-checked igual ao estado', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    expect(interno(el).type).toBe('checkbox');
    expect(interno(el).getAttribute('role')).toBe('switch');
    expect(interno(el).getAttribute('aria-checked')).toBe('false');
    expect(interno(el).labels?.[0]).toBe(parte(el, 'label'));
    interno(el).click();
    await el.updateComplete;
    expect(interno(el).getAttribute('aria-checked')).toBe('true');
    el.checked = false;
    await el.updateComplete;
    expect(interno(el).getAttribute('aria-checked')).toBe('false');
  });
  it('CT-35.03: sem rótulo, avisa em desenvolvimento', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await interruptor('<tg-switch></tg-switch>');
    expect(aviso.mock.calls.some((c) => String(c[0]).includes('sem label'))).toBe(true);
  });
});

describe('formulário', () => {
  function formulario(html: string): { form: HTMLFormElement; el: TgSwitch } {
    const form = criar(`<form>${html}</form>`) as HTMLFormElement;
    return { form, el: form.querySelector('tg-switch') as TgSwitch };
  }
  it('CT-35.02: ligado envia name=value; desligado e desabilitado não enviam', async () => {
    const { form, el } = formulario('<tg-switch name="notif" value="sim" checked label="Notificações"></tg-switch>');
    await el.updateComplete;
    expect(new FormData(form).get('notif')).toBe('sim');
    el.checked = false;
    await el.updateComplete;
    expect(new FormData(form).has('notif')).toBe(false);
    el.checked = true;
    el.disabled = true;
    await el.updateComplete;
    expect(new FormData(form).has('notif')).toBe(false);
  });
  it('o valor padrão é "on"', async () => {
    const { form, el } = formulario('<tg-switch name="n" checked label="Notificações"></tg-switch>');
    await el.updateComplete;
    expect(new FormData(form).get('n')).toBe('on');
  });
  it('<fieldset disabled> desabilita o campo e o clique não muda o estado', async () => {
    const form = criar('<form><fieldset disabled><tg-switch name="x" label="Notificações"></tg-switch></fieldset></form>');
    const el = form.querySelector('tg-switch') as TgSwitch;
    await el.updateComplete;
    expect(interno(el).disabled).toBe(true);
    expect(el.matches(':disabled')).toBe(true);
    interno(el).click();
    expect(el.checked).toBe(false);
  });
  it('reset volta ao atributo checked; o estado alterado pelo usuário é descartado', async () => {
    const { form, el } = formulario('<tg-switch name="t" checked label="Notificações"></tg-switch>');
    await el.updateComplete;
    interno(el).click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    form.reset();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(new FormData(form).get('t')).toBe('on');
  });
  it('o clique no rótulo alterna e o estado CSS checked acompanha', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    expect(estado(el, 'checked')).toBe(false);
    parte(el, 'label')!.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(estado(el, 'checked')).toBe(true);
  });
});

describe('teclado e eventos', () => {
  it('CT-35.04: Espaço alterna e Enter não alterna', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(interno(el));
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.checked).toBe(false);
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.checked).toBe(true);
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.checked).toBe(false);
  });
  it('CT-35.07: uma alternância dispara um input e um change no host, e nenhum evento tg-*', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    const tipos: string[] = [];
    for (const tipo of ['input', 'change', 'tg-change', 'tg-input']) el.addEventListener(tipo, () => tipos.push(tipo));
    interno(el).click();
    await el.updateComplete;
    expect(tipos).toEqual(['input', 'change']);
  });
  it('alterar por código não dispara evento', async () => {
    const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
    const ouvinte = vi.fn();
    el.addEventListener('input', ouvinte);
    el.addEventListener('change', ouvinte);
    el.checked = true;
    await el.updateComplete;
    expect(ouvinte).not.toHaveBeenCalled();
  });
});

describe('texto de estado e nome acessível', () => {
  it('CT-35.05 e CT-35.10: o texto de estado é visível, aria-hidden, fora do <label>, e traduzido nos três idiomas', async () => {
    const esperado = { pt: ['Desligado', 'Ligado'], en: ['Off', 'On'], es: ['Desactivado', 'Activado'] } as const;
    for (const [idioma, [desligado, ligado]] of Object.entries(esperado)) {
      document.documentElement.lang = idioma;
      const el = await interruptor('<tg-switch label="Notificações"></tg-switch>');
      const texto = parte(el, 'state')!;
      expect(texto.textContent!.trim()).toBe(desligado);
      expect(texto.getAttribute('aria-hidden')).toBe('true');
      expect(parte(el, 'label')!.contains(texto)).toBe(false);
      el.checked = true;
      await el.updateComplete;
      expect(parte(el, 'state')!.textContent!.trim()).toBe(ligado);
    }
  });
  it('CT-35.09: o nome acessível é o rótulo, sem o texto de estado', async () => {
    const el = await interruptor('<tg-switch label="Notificações" checked></tg-switch>');
    expect(parte(el, 'label')!.textContent!.trim()).toBe('Notificações');
    expect(interno(el).labels).toHaveLength(1);
  });
  it('hint e accessibleDescription ligam por aria-describedby', async () => {
    const el = await interruptor('<tg-switch label="Notificações" hint="Avisos" accessible-description="Efeito imediato"></tg-switch>');
    expect(interno(el).getAttribute('aria-describedby')).toBe('dica descricao');
  });
  it('label-hidden mantém o rótulo no nome por classe de só leitor', async () => {
    const el = await interruptor('<tg-switch label="Selecionar linha" label-hidden></tg-switch>');
    expect(parte(el, 'label')!.classList.contains('so-leitor')).toBe(true);
    expect(getComputedStyle(parte(el, 'label')!).display).not.toBe('none');
  });
});
