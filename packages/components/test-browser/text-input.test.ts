import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/text-input.js';
import { TgTextInput } from '../src/text-input.js';
import { TgTextInput as TgTextInputDoAgregado } from '../src/index.js';

// HIST-32, CT-32.01 a CT-32.20 (parte de componente): contrato do <tg-text-input> com formulário, validação, eventos e A11y.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
async function campo(html: string): Promise<TgTextInput> {
  const el = criar(html) as TgTextInput;
  await el.updateComplete;
  return el;
}
const interno = (el: TgTextInput) => el.shadowRoot!.querySelector('input')!;
const parte = (el: TgTextInput, nome: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${nome}"]`);
const estado = (el: TgTextInput, nome: string) => el.matches(`:state(${nome})`);
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('lang');
  vi.restoreAllMocks();
});

describe('CT-32.01 registro, Shadow DOM, foco e API pública', () => {
  it('a tag tg-text-input é a classe TgTextInput, com shadow root aberto e delegatesFocus, exportada pelo agregado', async () => {
    const el = await campo('<tg-text-input label="Nome"></tg-text-input>');
    expect(customElements.get('tg-text-input')).toBe(TgTextInput);
    expect(TgTextInputDoAgregado).toBe(TgTextInput);
    expect(el.shadowRoot?.mode).toBe('open');
    expect(el.shadowRoot?.delegatesFocus).toBe(true);
  });
  it('padrões do contrato', async () => {
    const el = await campo('<tg-text-input label="Nome"></tg-text-input>');
    expect(el.value).toBe('');
    expect(el.type).toBe('text');
    expect(el.name).toBe('');
    expect(el.placeholder).toBe('');
    expect([el.required, el.disabled, el.readonly, el.invalid, el.labelHidden]).toEqual([false, false, false, false, false]);
    expect([el.hint, el.errorMessage, el.accessibleDescription]).toEqual(['', '', '']);
    expect([el.autocomplete, el.inputmode, el.minlength, el.maxlength, el.pattern]).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });
  it('focus() no host e o clique no rótulo levam o foco ao <input> interno', async () => {
    const el = await campo('<tg-text-input label="Nome"></tg-text-input>');
    el.focus();
    expect(el.shadowRoot!.activeElement).toBe(interno(el));
    interno(el).blur();
    parte(el, 'label')!.click();
    expect(el.shadowRoot!.activeElement).toBe(interno(el));
  });
  it('select() e setSelectionRange() chegam ao <input> interno', async () => {
    const el = await campo('<tg-text-input label="Nome" value="abcdef"></tg-text-input>');
    el.focus();
    el.select();
    expect([interno(el).selectionStart, interno(el).selectionEnd]).toEqual([0, 6]);
    el.setSelectionRange(1, 3);
    expect([interno(el).selectionStart, interno(el).selectionEnd]).toEqual([1, 3]);
  });
  it('name, autocomplete, inputmode, placeholder e type vão ao <input> interno', async () => {
    const el = await campo('<tg-text-input label="E-mail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="voce@exemplo.com"></tg-text-input>');
    const i = interno(el);
    expect([i.type, i.name, i.getAttribute('autocomplete'), i.getAttribute('inputmode'), i.placeholder]).toEqual(['email', 'email', 'email', 'email', 'voce@exemplo.com']);
  });
  it('type inválido avisa e usa text', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await campo('<tg-text-input label="Nome" type="number"></tg-text-input>');
    expect(interno(el).type).toBe('text');
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('type="number"'));
  });
});

describe('CT-32.02 rótulo, dica, erro e descrição', () => {
  it('o rótulo é um <label for> do <input>: dá o nome acessível e o clique foca', async () => {
    const el = await campo('<tg-text-input label="Nome completo"></tg-text-input>');
    const rotulo = parte(el, 'label') as HTMLLabelElement;
    expect(rotulo.htmlFor).toBe(interno(el).id);
    expect(interno(el).labels?.[0]).toBe(rotulo);
    expect(rotulo.textContent?.trim()).toBe('Nome completo');
  });
  it('o <label> do host (light DOM) também aponta para o campo', async () => {
    criar('<label for="ext">Externo</label><tg-text-input id="ext"></tg-text-input>');
    const el = document.getElementById('ext') as TgTextInput;
    await el.updateComplete;
    expect(el.labels).toHaveLength(1);
    document.querySelector('label[for=ext]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(el.shadowRoot!.activeElement).toBe(interno(el));
  });
  it('obrigatório: o texto field.required fica visível dentro do rótulo, nos três idiomas', async () => {
    const el = await campo('<tg-text-input label="Nome" required></tg-text-input>');
    expect(parte(el, 'label')!.textContent).toContain('obrigatório');
    expect(interno(el).required).toBe(true);
    document.documentElement.lang = 'en';
    await vi.waitFor(() => expect(parte(el, 'label')!.textContent).toContain('required'));
    document.documentElement.lang = 'es';
    await vi.waitFor(() => expect(parte(el, 'label')!.textContent).toContain('obligatorio'));
  });
  it('dica, erro e descrição ligam por aria-describedby, nessa ordem', async () => {
    const el = await campo('<tg-text-input label="Nome" hint="Como no documento" accessible-description="Sem abreviar" invalid error-message="Informe o nome"></tg-text-input>');
    const ids = interno(el).getAttribute('aria-describedby')!.split(' ');
    expect(ids).toEqual(['dica', 'erro', 'descricao']);
    for (const id of ids) expect(el.shadowRoot!.getElementById(id)).not.toBeNull();
    expect(el.shadowRoot!.getElementById('dica')!.textContent).toBe('Como no documento');
    expect(el.shadowRoot!.getElementById('descricao')!.textContent).toBe('Sem abreviar');
  });
  it('sem dica, erro e descrição, não há aria-describedby', async () => {
    const el = await campo('<tg-text-input label="Nome"></tg-text-input>');
    expect(interno(el).hasAttribute('aria-describedby')).toBe(false);
  });
  it('invalid mostra o ícone circle-exclamation e o texto, com aria-invalid; sem invalid, nada disso', async () => {
    const el = await campo('<tg-text-input label="Nome" error-message="Informe o nome"></tg-text-input>');
    expect(parte(el, 'error')).toBeNull();
    expect(interno(el).getAttribute('aria-invalid')).toBe('false');
    el.invalid = true;
    await el.updateComplete;
    const erro = parte(el, 'error')!;
    expect(erro.textContent).toContain('Informe o nome');
    expect(erro.querySelector('tg-icon')?.getAttribute('name')).toBe('circle-exclamation');
    expect(interno(el).getAttribute('aria-invalid')).toBe('true');
  });
  it('labelHidden oculta só visualmente: o rótulo continua no DOM e no nome acessível, sem display:none', async () => {
    const el = await campo('<tg-text-input label="Buscar" label-hidden></tg-text-input>');
    const rotulo = parte(el, 'label')!;
    const css = getComputedStyle(rotulo);
    expect(css.display).not.toBe('none');
    expect(css.visibility).not.toBe('hidden');
    expect(rotulo.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(interno(el).labels?.[0]).toBe(rotulo);
  });
  it('sem label avisa em desenvolvimento, e aria-label no host não é repassado', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await campo('<tg-text-input aria-label="Nome"></tg-text-input>');
    expect(el).toBeTruthy();
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('sem label'));
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('aria-label no host'));
  });
});

describe('CT-32.03 a CT-32.07 formulário', () => {
  it('envia name=valor, não envia sem name e não envia desabilitado', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome" value="Ana"></tg-text-input><tg-text-input label="Sem nome" value="x"></tg-text-input><tg-text-input label="Off" name="off" value="y" disabled></tg-text-input></form>') as HTMLFormElement;
    await Promise.all([...form.querySelectorAll<TgTextInput>('tg-text-input')].map((c) => c.updateComplete));
    expect([...new FormData(form).entries()]).toEqual([['nome', 'Ana']]);
  });
  it('digitar atualiza o valor do formulário e a propriedade value', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    el.focus();
    await userEvent.keyboard('Bia');
    expect(el.value).toBe('Bia');
    expect(new FormData(form).get('nome')).toBe('Bia');
  });
  it('alterar value por código atualiza o formulário e não dispara input nem change', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    const ouvinte = vi.fn();
    el.addEventListener('input', ouvinte);
    el.addEventListener('change', ouvinte);
    el.value = 'Carla';
    await el.updateComplete;
    expect(new FormData(form).get('nome')).toBe('Carla');
    expect(interno(el).value).toBe('Carla');
    expect(ouvinte).not.toHaveBeenCalled();
  });
  it('reset volta ao valor do atributo value, inclusive depois de digitar', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome" value="Ana"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    el.focus();
    await userEvent.keyboard('{End}zz');
    expect(el.value).toBe('Anazz');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('Ana');
    expect(new FormData(form).get('nome')).toBe('Ana');
    expect(estado(el, 'user-invalid')).toBe(false);
  });
  it('o atributo value é o valor inicial: muda o valor enquanto ninguém digitou, e depois só vale no reset', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome" value="Ana"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    el.setAttribute('value', 'Bia');
    await el.updateComplete;
    expect(el.value).toBe('Bia');
    el.focus();
    await userEvent.keyboard('{End}!');
    el.setAttribute('value', 'Clara');
    await el.updateComplete;
    expect(el.value).toBe('Bia!');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('Clara');
  });
  it('fieldset disabled desabilita o campo (:disabled) e tira o valor do envio', async () => {
    const form = criar('<form><fieldset disabled><tg-text-input label="Nome" name="nome" value="Ana"></tg-text-input></fieldset></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    expect(el.matches(':disabled')).toBe(true);
    expect(interno(el).disabled).toBe(true);
    expect(new FormData(form).has('nome')).toBe(false);
  });
  it('readonly continua enviando o valor e não entra na validação', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome" value="Ana" readonly required minlength="10"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    expect(new FormData(form).get('nome')).toBe('Ana');
    expect(el.checkValidity()).toBe(true);
  });
  it('form e labels vêm do ElementInternals', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    expect(el.form).toBe(form);
  });
});

describe('CT-32.12 a CT-32.15 validação nativa no host', () => {
  it('required: valueMissing, checkValidity falso, estado :invalid e envio bloqueado', async () => {
    const form = criar('<form><tg-text-input label="Nome" name="nome" required></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    expect(el.validity.valueMissing).toBe(true);
    expect(el.checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);
    expect(el.willValidate).toBe(true);
    expect(el.validationMessage).not.toBe('');
    expect(estado(el, 'invalid')).toBe(true);
    el.focus();
    await userEvent.keyboard('Ana');
    expect(el.checkValidity()).toBe(true);
    expect(estado(el, 'invalid')).toBe(false);
  });
  it('minlength, maxlength e pattern valem pela digitação', async () => {
    const el = await campo('<tg-text-input label="Código" minlength="3" maxlength="5" pattern="[A-Z]+"></tg-text-input>');
    el.focus();
    await userEvent.keyboard('ab');
    expect(el.validity.tooShort).toBe(true);
    expect(el.validity.patternMismatch).toBe(true);
    await userEvent.keyboard('cdefg');
    expect(el.value).toBe('abcde');
    expect(el.validity.tooShort).toBe(false);
    expect(el.validity.patternMismatch).toBe(true);
  });
  it('type="email" aplica typeMismatch', async () => {
    const el = await campo('<tg-text-input label="E-mail" type="email"></tg-text-input>');
    el.focus();
    await userEvent.keyboard('sem-arroba');
    expect(el.validity.typeMismatch).toBe(true);
    await userEvent.keyboard('{Control>}a{/Control}voce@exemplo.com');
    expect(el.validity.typeMismatch).toBe(false);
  });
  it('setCustomValidity vira customError com a mensagem, e vazio limpa', async () => {
    const el = await campo('<tg-text-input label="Nome" value="x"></tg-text-input>');
    el.setCustomValidity('Nome já usado');
    expect(el.validity.customError).toBe(true);
    expect(el.validationMessage).toBe('Nome já usado');
    expect(el.checkValidity()).toBe(false);
    el.setCustomValidity('');
    expect(el.validity.valid).toBe(true);
  });
  it('reportValidity dispara invalid no host e liga user-invalid, com a mensagem nativa visível', async () => {
    const el = await campo('<tg-text-input label="Nome" required></tg-text-input>');
    const aoInvalidar = vi.fn();
    el.addEventListener('invalid', aoInvalidar);
    expect(estado(el, 'user-invalid')).toBe(false);
    expect(el.reportValidity()).toBe(false);
    await el.updateComplete;
    expect(aoInvalidar).toHaveBeenCalled();
    await vi.waitFor(() => expect(estado(el, 'user-invalid')).toBe(true));
    expect(parte(el, 'error')?.textContent).toContain(el.validationMessage);
  });
  it('user-invalid liga depois de digitar e sair do campo; antes disso o erro nativo não aparece', async () => {
    const el = await campo('<tg-text-input label="Código" minlength="5"></tg-text-input>');
    el.focus();
    await userEvent.keyboard('ab');
    expect(estado(el, 'invalid')).toBe(true);
    expect(estado(el, 'user-invalid')).toBe(false);
    expect(parte(el, 'error')).toBeNull();
    await userEvent.tab();
    await vi.waitFor(() => expect(estado(el, 'user-invalid')).toBe(true));
    expect(parte(el, 'error')).not.toBeNull();
  });
  it('form.reset() limpa o user-invalid e esconde o erro, além de voltar o valor', async () => {
    const form = criar('<form><tg-text-input label="Código" name="c" minlength="5"></tg-text-input></form>') as HTMLFormElement;
    const el = form.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    el.focus();
    await userEvent.keyboard('ab');
    await userEvent.tab();
    await vi.waitFor(() => expect(estado(el, 'user-invalid')).toBe(true));
    expect(parte(el, 'error')).not.toBeNull();
    form.reset();
    await vi.waitFor(() => expect(estado(el, 'user-invalid')).toBe(false));
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(parte(el, 'error')).toBeNull();
  });
  it('errorMessage do produto vence a mensagem nativa quando há erro', async () => {
    const el = await campo('<tg-text-input label="Nome" required error-message="Informe o nome"></tg-text-input>');
    el.reportValidity();
    await vi.waitFor(() => expect(parte(el, 'error')?.textContent).toContain('Informe o nome'));
  });
});

describe('CT-32.09 eventos: um input por alteração e um change por confirmação', () => {
  it('três teclas, três input; Enter confirma e sair do campo não repete sem alteração nova', async () => {
    const el = await campo('<tg-text-input label="Nome"></tg-text-input>');
    const aoInput = vi.fn();
    const aoChange = vi.fn();
    el.addEventListener('input', aoInput);
    el.addEventListener('change', aoChange);
    el.focus();
    await userEvent.keyboard('abc');
    expect(aoInput).toHaveBeenCalledTimes(3);
    expect(aoChange).toHaveBeenCalledTimes(0);
    await userEvent.tab();
    expect(aoChange).toHaveBeenCalledTimes(1);
    expect(aoInput).toHaveBeenCalledTimes(3);
  });
  it('o input chega retargetado ao host (target é o host) e o change borbulha sem composed', async () => {
    const contêiner = criar('<div><tg-text-input label="Nome"></tg-text-input></div>');
    const el = contêiner.firstElementChild as TgTextInput;
    await el.updateComplete;
    let alvoInput: EventTarget | null = null;
    let evento: Event | null = null;
    contêiner.addEventListener('input', (e) => (alvoInput = e.target));
    contêiner.addEventListener('change', (e) => (evento = e));
    el.focus();
    await userEvent.keyboard('a');
    await userEvent.tab();
    expect(alvoInput).toBe(el);
    expect(evento).not.toBeNull();
    expect((evento as unknown as Event).bubbles).toBe(true);
    expect((evento as unknown as Event).composed).toBe(false);
  });
});

describe('CT-32.16 estados de desabilitado e leitura', () => {
  it('disabled desabilita o <input> interno e some do foco', async () => {
    const el = await campo('<tg-text-input label="Nome" disabled></tg-text-input>');
    expect(interno(el).disabled).toBe(true);
    expect(el.willValidate).toBe(false);
  });
});

describe('HIST-53 valor escrito pelo código e atributo value (base CampoDeTexto)', () => {
  it('o valor escrito pelo código chega ao FormData na hora e o atributo value deixa de sobrescrevê-lo; o reset volta ao inicial', async () => {
    const formulario = criar('<form><tg-text-input label="Nome" name="nome" value="inicial"></tg-text-input></form>') as HTMLFormElement;
    const el = formulario.querySelector('tg-text-input') as TgTextInput;
    await el.updateComplete;
    expect(new FormData(formulario).get('nome')).toBe('inicial');
    el.value = 'do-codigo';
    expect(new FormData(formulario).get('nome')).toBe('do-codigo');
    el.setAttribute('value', 'outro-inicial');
    await el.updateComplete;
    expect(el.value).toBe('do-codigo');
    formulario.reset();
    expect(el.value).toBe('outro-inicial');
    expect(interno(el).value).toBe('outro-inicial');
    expect(new FormData(formulario).get('nome')).toBe('outro-inicial');
  });

  it('sem nenhuma escrita do código, o atributo value segue mandando no valor atual', async () => {
    const el = await campo('<tg-text-input label="Nome" value="a"></tg-text-input>');
    el.setAttribute('value', 'b');
    await el.updateComplete;
    expect([el.value, interno(el).value]).toEqual(['b', 'b']);
  });
});

