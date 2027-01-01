import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/password-input.js';
import { TgPasswordInput } from '../src/password-input.js';
import { TgPasswordInput as TgPasswordInputDoAgregado } from '../src/index.js';

// HIST-53: contrato do <tg-password-input> (DA-54, 54b): botão de nome fixo com aria-pressed, revealed, cursor, segurança, formulário.
const criados: HTMLElement[] = [];
function criar(html: string): HTMLElement {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as HTMLElement;
}
async function campo(html: string): Promise<TgPasswordInput> {
  const el = criar(html) as TgPasswordInput;
  await el.updateComplete;
  return el;
}
const interno = (el: TgPasswordInput) => el.shadowRoot!.querySelector('input')!;
const botao = (el: TgPasswordInput) => el.shadowRoot!.querySelector<HTMLButtonElement>('[part="toggle"]')!;
beforeEach(() => {
  // O nome do botão vem do catálogo: sem `lang` fixo dependeria do idioma do runner.
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  document.documentElement.removeAttribute('lang');
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('HIST-53 <tg-password-input>', () => {
  it('é a classe TgPasswordInput, exportada pelo agregado, com shadow aberto e foco delegado; os padrões do contrato', async () => {
    const el = await campo('<tg-password-input label="Senha"></tg-password-input>');
    expect(customElements.get('tg-password-input')).toBe(TgPasswordInput);
    expect(TgPasswordInputDoAgregado).toBe(TgPasswordInput);
    expect(el.shadowRoot?.delegatesFocus).toBe(true);
    expect([el.revealed, el.autocomplete, el.value]).toEqual(['false', 'current-password', ''].map((v, i) => (i === 0 ? false : v)));
    expect(interno(el).type).toBe('password');
    expect('type' in el).toBe(false);
  });

  it('o botão tem nome fixo "Mostrar senha", aria-pressed acompanha revealed e o alvo tem ao menos 24 px', async () => {
    const el = await campo('<tg-password-input label="Senha"></tg-password-input>');
    const b = botao(el);
    expect([b.getAttribute('aria-label'), b.getAttribute('aria-pressed'), b.type]).toEqual(['Mostrar senha', 'false', 'button']);
    b.click();
    await el.updateComplete;
    expect([b.getAttribute('aria-label'), b.getAttribute('aria-pressed'), el.revealed, interno(el).type]).toEqual(['Mostrar senha', 'true', true, 'text']);
    const caixa = b.getBoundingClientRect();
    expect(Math.min(caixa.width, caixa.height)).toBeGreaterThanOrEqual(24);
    expect(b.querySelector('tg-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('o botão fica na ordem de tabulação, depois do campo, e funciona por teclado', async () => {
    const el = await campo('<tg-password-input label="Senha"></tg-password-input>');
    interno(el).focus();
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(botao(el));
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.revealed).toBe(true);
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.revealed).toBe(false);
  });

  it('alternar preserva o valor e a seleção, e não dispara input nem change', async () => {
    const el = await campo('<tg-password-input label="Senha" value="segredo123"></tg-password-input>');
    const aoEvento = vi.fn();
    el.addEventListener('input', aoEvento);
    el.addEventListener('change', aoEvento);
    interno(el).focus();
    interno(el).setSelectionRange(2, 6);
    botao(el).click();
    await el.updateComplete;
    await Promise.resolve();
    expect([interno(el).value, interno(el).selectionStart, interno(el).selectionEnd]).toEqual(['segredo123', 2, 6]);
    botao(el).click();
    await el.updateComplete;
    await Promise.resolve();
    expect([interno(el).value, interno(el).selectionStart, interno(el).selectionEnd]).toEqual(['segredo123', 2, 6]);
    expect(aoEvento).not.toHaveBeenCalled();
  });

  it('o valor nunca vai para atributo nem para aviso, e o atributo revealed acompanha a propriedade', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await campo('<tg-password-input label="Senha"></tg-password-input>');
    el.value = 'senha-secreta';
    el.revealed = true;
    await el.updateComplete;
    expect(el.getAttribute('value')).toBeNull();
    expect(interno(el).getAttribute('value')).toBeNull();
    expect(el.hasAttribute('revealed')).toBe(true);
    expect(JSON.stringify(aviso.mock.calls)).not.toContain('senha-secreta');
  });

  it('redefinir o formulário esconde a senha e volta ao valor inicial', async () => {
    const formulario = criar('<form><tg-password-input label="Senha" name="senha" value="inicial"></tg-password-input></form>') as HTMLFormElement;
    const el = formulario.querySelector('tg-password-input') as TgPasswordInput;
    await el.updateComplete;
    el.value = 'outra';
    el.revealed = true;
    await el.updateComplete;
    formulario.reset();
    await el.updateComplete;
    expect([el.revealed, el.value, interno(el).type]).toEqual([false, 'inicial', 'password']);
  });

  it('o envio do formulário esconde a senha antes de o navegador ler o campo, e o valor segue no FormData', async () => {
    const formulario = criar('<form><tg-password-input label="Senha" name="senha"></tg-password-input></form>') as HTMLFormElement;
    formulario.addEventListener('submit', (e) => e.preventDefault());
    const el = formulario.querySelector('tg-password-input') as TgPasswordInput;
    await el.updateComplete;
    el.value = 'segredo';
    el.revealed = true;
    await el.updateComplete;
    expect(interno(el).type).toBe('text');
    let tipoNoEnvio = '';
    formulario.addEventListener('submit', () => (tipoNoEnvio = interno(el).type), true);
    formulario.requestSubmit();
    expect(el.revealed).toBe(false);
    expect(interno(el).type).toBe('password');
    expect(tipoNoEnvio).toBe('password');
    expect(new FormData(formulario).get('senha')).toBe('segredo');
  });

  it('montar o FormData não esconde a senha: revealed só volta a false no envio e no reset (DA-54h)', async () => {
    const formulario = criar('<form><tg-password-input label="Senha" name="senha"></tg-password-input></form>') as HTMLFormElement;
    const el = formulario.querySelector('tg-password-input') as TgPasswordInput;
    await el.updateComplete;
    el.value = 'segredo';
    el.revealed = true;
    await el.updateComplete;
    expect(new FormData(formulario).get('senha')).toBe('segredo');
    await el.updateComplete;
    expect(el.revealed).toBe(true);
    expect(interno(el).type).toBe('text');
  });

  it('o valor escrito pelo código chega ao FormData na hora e o atributo value deixa de sobrescrevê-lo', async () => {
    const formulario = criar('<form><tg-password-input label="Senha" name="senha" value="inicial"></tg-password-input></form>') as HTMLFormElement;
    const el = formulario.querySelector('tg-password-input') as TgPasswordInput;
    await el.updateComplete;
    el.value = 'do-codigo';
    expect(new FormData(formulario).get('senha')).toBe('do-codigo');
    el.setAttribute('value', 'outro-inicial');
    await el.updateComplete;
    expect(el.value).toBe('do-codigo');
    formulario.reset();
    expect(el.value).toBe('outro-inicial');
  });

  it('redefinir o formulário esconde a senha e devolve o valor inicial na hora, sem esperar a renderização', async () => {
    const formulario = criar('<form><tg-password-input label="Senha" name="senha" value="inicial"></tg-password-input></form>') as HTMLFormElement;
    const el = formulario.querySelector('tg-password-input') as TgPasswordInput;
    await el.updateComplete;
    el.value = 'digitada';
    el.revealed = true;
    await el.updateComplete;
    formulario.reset();
    expect(interno(el).type).toBe('password');
    expect(interno(el).value).toBe('inicial');
    expect(new FormData(formulario).get('senha')).toBe('inicial');
  });

  it('mudar revealed pelo código mantém o cursor e a seleção', async () => {
    const el = await campo('<tg-password-input label="Senha" value="segredo123"></tg-password-input>');
    interno(el).focus();
    interno(el).setSelectionRange(2, 5);
    el.revealed = true;
    await el.updateComplete;
    expect([interno(el).type, interno(el).selectionStart, interno(el).selectionEnd]).toEqual(['text', 2, 5]);
    el.revealed = false;
    await el.updateComplete;
    expect([interno(el).type, interno(el).selectionStart, interno(el).selectionEnd]).toEqual(['password', 2, 5]);
  });

  it('a restauração do navegador nunca devolve a senha ao campo', async () => {
    const el = await campo('<tg-password-input label="Senha" name="senha"></tg-password-input>');
    el.formStateRestoreCallback('segredo');
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(interno(el).value).toBe('');
  });

  it('enquanto revelada, desliga corretor, capitalização e autocorreção do input interno', async () => {
    const el = await campo('<tg-password-input label="Senha"></tg-password-input>');
    expect(interno(el).getAttribute('spellcheck')).toBeNull();
    el.revealed = true;
    await el.updateComplete;
    expect([interno(el).getAttribute('spellcheck'), interno(el).getAttribute('autocapitalize'), interno(el).getAttribute('autocorrect')]).toEqual(['false', 'off', 'off']);
    el.revealed = false;
    await el.updateComplete;
    expect(interno(el).getAttribute('spellcheck')).toBeNull();
  });

  it('valida como o Text Input: required, minlength, erro e descrição ligados ao campo', async () => {
    const el = await campo('<tg-password-input label="Senha" required minlength="8" hint="Mínimo de 8" error-message="Senha curta" invalid></tg-password-input>');
    expect(el.validity.valueMissing).toBe(true);
    el.value = 'abc';
    await el.updateComplete;
    expect(interno(el).getAttribute('aria-describedby')).toContain('dica');
    expect(interno(el).getAttribute('aria-invalid')).toBe('true');
  });

  it('desabilitado desabilita também o botão', async () => {
    const el = await campo('<tg-password-input label="Senha" disabled></tg-password-input>');
    expect([interno(el).disabled, botao(el).disabled]).toEqual([true, true]);
  });

  it('expõe as parts label, input, toggle, hint e error', async () => {
    const el = await campo('<tg-password-input label="Senha" hint="Ajuda" invalid error-message="Erro"></tg-password-input>');
    for (const parte of ['label', 'input', 'toggle', 'hint', 'error']) expect(el.shadowRoot!.querySelector(`[part="${parte}"]`), parte).not.toBeNull();
  });
});
