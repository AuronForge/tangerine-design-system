import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/button.js';
import type { TgButton } from '../src/button.js';

const criados: HTMLElement[] = [];
function montar(html: string): HTMLElement {
  const c = document.createElement('div');
  c.innerHTML = html;
  document.body.append(c);
  criados.push(c);
  return c;
}
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});
const aviso = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);
const esperarMutacao = () => new Promise((r) => setTimeout(r, 0));
const esperarAcao = () => new Promise((r) => setTimeout(r, 20));

describe('CT-18.04/08 formulário', () => {
  async function formulario(tipo?: string) {
    const c = montar(`<form><input name="a" value="x"><tg-button ${tipo ? `type="${tipo}"` : ''} label="Ok"></tg-button></form>`);
    const form = c.querySelector('form')!;
    const botao = c.querySelector('tg-button') as TgButton;
    await botao.updateComplete;
    const envios: string[] = [];
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      envios.push('submit');
    });
    form.addEventListener('reset', () => envios.push('reset'));
    return { form, botao, envios };
  }

  it('sem type não envia (padrão button)', async () => {
    const { botao, envios } = await formulario();
    botao.click();
    await esperarAcao();
    expect(envios).toEqual([]);
  });
  it('type=submit chama requestSubmit', async () => {
    const { botao, envios } = await formulario('submit');
    const espiao = vi.spyOn(HTMLFormElement.prototype, 'requestSubmit');
    botao.click();
    await esperarAcao();
    expect(espiao).toHaveBeenCalledOnce();
    expect(envios).toEqual(['submit']);
  });
  it('type=reset chama reset', async () => {
    const { botao, envios, form } = await formulario('reset');
    const input = form.querySelector('input')!;
    input.value = 'mudou';
    botao.click();
    await esperarAcao();
    expect(envios).toEqual(['reset']);
    expect(input.value).toBe('x');
  });
  it('fora de formulário o submit não quebra', async () => {
    const c = montar('<tg-button type="submit" label="Ok"></tg-button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    expect(() => botao.click()).not.toThrow();
    await esperarAcao();
  });
  it('CT-18.09 name e value não entram no FormData', async () => {
    const c = montar('<form><tg-button name="acao" value="salvar" type="submit" label="Ok"></tg-button></form>');
    const form = c.querySelector('form')!;
    await (c.querySelector('tg-button') as TgButton).updateComplete;
    expect([...new FormData(form).keys()]).not.toContain('acao');
  });
  it('click cancelado por ouvinte do host não envia nem reseta', async () => {
    for (const tipo of ['submit', 'reset']) {
      const { botao, envios } = await formulario(tipo);
      botao.addEventListener('click', (e) => e.preventDefault());
      botao.click();
      await esperarAcao();
      expect(envios).toEqual([]);
    }
  });
  it('click cancelado em ancestral (form, document) não envia nem reseta', async () => {
    for (const tipo of ['submit', 'reset']) {
      const { botao, form, envios } = await formulario(tipo);
      const cancelar = (e: Event) => e.preventDefault();
      form.addEventListener('click', cancelar);
      botao.click();
      await esperarAcao();
      form.removeEventListener('click', cancelar);
      document.addEventListener('click', cancelar);
      botao.click();
      await esperarAcao();
      document.removeEventListener('click', cancelar);
      expect(envios).toEqual([]);
    }
  });
});

describe('desabilitado por fieldset e atributos removidos', () => {
  it('dentro de <fieldset disabled> o botão não foca, não dispara click e não envia', async () => {
    const c = montar('<form><fieldset disabled><tg-button type="submit" label="Ok"></tg-button></fieldset></form>');
    const form = c.querySelector('form')!;
    const botao = c.querySelector('tg-button') as TgButton;
    await botao.updateComplete;
    const envios = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener('submit', envios);
    const cliques = vi.fn();
    botao.addEventListener('click', cliques);
    botao.click();
    await esperarAcao();
    expect(cliques).not.toHaveBeenCalled();
    expect(envios).not.toHaveBeenCalled();
    expect(botao.shadowRoot!.querySelector('button')!.disabled).toBe(true);
    c.querySelector('fieldset')!.disabled = false;
    await botao.updateComplete;
    expect(botao.shadowRoot!.querySelector('button')!.disabled).toBe(false);
  });
  it('remover accessible-label e label não quebra a atualização', async () => {
    aviso();
    const botao = montar('<tg-button label="Ok" accessible-label="A"></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    botao.removeAttribute('accessible-label');
    botao.removeAttribute('label');
    await expect(botao.updateComplete).resolves.toBe(true);
  });
  it('form com controle chamado reset ou requestSubmit ainda recebe a ação', async () => {
    const c = montar('<form><input name="reset"><input name="requestSubmit"><tg-button type="submit" label="Ok"></tg-button></form>');
    const form = c.querySelector('form')!;
    const botao = c.querySelector('tg-button') as TgButton;
    await botao.updateComplete;
    const envios = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener('submit', envios);
    botao.click();
    await esperarAcao();
    expect(envios).toHaveBeenCalledOnce();
  });
});

describe('CT-18.01/03/07/10/11 ativação e disabled', () => {
  it('Enter e Espaço disparam um click cada', async () => {
    const c = montar('<tg-button label="Ok"></tg-button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    const cliques = vi.fn();
    botao.addEventListener('click', cliques);
    botao.focus();
    await userEvent.keyboard('{Enter}');
    expect(cliques).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(cliques).toHaveBeenCalledTimes(2);
  });
  it('disabled: click no host e no interno não chega ao ouvinte, e não recebe foco', async () => {
    const c = montar('<tg-button disabled label="Ok"></tg-button><button id="antes">a</button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    const cliques = vi.fn();
    botao.addEventListener('click', cliques);
    botao.click();
    botao.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    botao.shadowRoot!.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(cliques).not.toHaveBeenCalled();
    botao.focus();
    expect(document.activeElement).not.toBe(botao);
  });
  it('só o click nativo dispara (nenhum tg-*)', async () => {
    const c = montar('<tg-button label="Ok"></tg-button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    const tipos: string[] = [];
    for (const t of ['tg-click', 'tg-press', 'tg-change']) botao.addEventListener(t, () => tipos.push(t));
    botao.click();
    expect(tipos).toEqual([]);
  });
});

describe('CT-18.02/14 papel e nome acessível (árvore de acessibilidade)', () => {
  const botaoPorNome = (nome: string) => page.getByRole('button', { name: nome, exact: true });

  it('CT-18.02: papel de botão e nome vindo do rótulo; o host não tem role', async () => {
    const botao = montar('<tg-button label="Enviar pedido"></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    const achado = botaoPorNome('Enviar pedido').element();
    expect(achado).toBe(botao.shadowRoot!.querySelector('button'));
    expect(botao.hasAttribute('role')).toBe(false);
  });

  it('CT-18.14: accessibleLabel vence o slot, o slot vence o label', async () => {
    const botao = montar('<tg-button label="Do label" accessible-label="Do accessibleLabel">Do slot</tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    const interno = botao.shadowRoot!.querySelector('button');
    expect(botaoPorNome('Do accessibleLabel').element()).toBe(interno);

    botao.accessibleLabel = '';
    await botao.updateComplete;
    expect(botaoPorNome('Do slot').element()).toBe(interno);

    botao.textContent = '';
    await botao.updateComplete;
    expect(botaoPorNome('Do label').element()).toBe(interno);
  });

  it('CT-18.15: accessibleDescription vira a descrição do botão interno', async () => {
    const botao = montar('<tg-button label="Excluir" accessible-description="Remove o item para sempre"></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    await expect.element(botaoPorNome('Excluir')).toHaveAccessibleDescription('Remove o item para sempre');
  });
});

describe('CT-18.06 roteiro de teclado: Tab e Shift+Tab (K1, K4)', () => {
  it('Tab entra no botão e Shift+Tab sai dele; com disabled o Tab o pula', async () => {
    const c = montar('<button id="antes">a</button><tg-button label="Ok"></tg-button><button id="depois">d</button>');
    const antes = c.querySelector('#antes') as HTMLElement;
    const depois = c.querySelector('#depois') as HTMLElement;
    const botao = c.querySelector('tg-button') as TgButton;
    await botao.updateComplete;
    antes.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(botao);
    expect(botao.shadowRoot!.activeElement?.tagName).toBe('BUTTON');
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(botao);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(antes);

    botao.disabled = true;
    await botao.updateComplete;
    await userEvent.tab();
    expect(document.activeElement).toBe(depois);
  });
});

describe('nome acessível: aria-hidden e mudanças no conteúdo do slot', () => {
  it('texto dentro de aria-hidden não dá nome e avisa', async () => {
    const espiao = aviso();
    const botao = montar('<tg-button><span aria-hidden="true">Salvar</span></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    expect(espiao).toHaveBeenCalledWith(expect.stringMatching(/sem nome acessível/));
  });
  it('filho aria-hidden dentro de um wrapper não dá nome (caso ★)', async () => {
    const espiao = aviso();
    const botao = montar('<tg-button><span><span aria-hidden="true">★</span></span></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    expect(espiao).toHaveBeenCalledWith(expect.stringMatching(/sem nome acessível/));
  });
  it('wrapper com texto visível e filho aria-hidden continua com nome', async () => {
    const espiao = aviso();
    const botao = montar('<tg-button><span>Favoritar <span aria-hidden="true">★</span></span></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    expect(espiao).not.toHaveBeenCalledWith(expect.stringMatching(/sem nome acessível/));
  });
  it('esvaziar o texto depois do primeiro render avisa; devolver o texto rearma o aviso', async () => {
    const espiao = aviso();
    const botao = montar('<tg-button>Salvar</tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    expect(espiao).not.toHaveBeenCalled();
    botao.firstChild!.textContent = '';
    await esperarMutacao();
    expect(espiao).toHaveBeenCalledTimes(1);
    botao.firstChild!.textContent = 'Salvar';
    await esperarMutacao();
    botao.firstChild!.textContent = '';
    await esperarMutacao();
    expect(espiao).toHaveBeenCalledTimes(2);
  });
});

describe('CT-18.12/16 aviso de nome acessível vazio', () => {
  it('só ícone: avisa; com accessibleLabel: não', async () => {
    const espiao = aviso();
    const c = montar('<tg-button><svg aria-hidden="true" width="8" height="8"></svg></tg-button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    expect(espiao).toHaveBeenCalledWith(expect.stringMatching(/\[tangerine\].*nome acessível/));
    espiao.mockClear();
    const c2 = montar('<tg-button accessible-label="Fechar"><svg aria-hidden="true" width="8" height="8"></svg></tg-button>');
    await (c2.firstElementChild as TgButton).updateComplete;
    expect(espiao).not.toHaveBeenCalled();
  });
  it('texto no slot ou label: não avisa', async () => {
    const espiao = aviso();
    await (montar('<tg-button>Salvar</tg-button>').firstElementChild as TgButton).updateComplete;
    await (montar('<tg-button label="Salvar"></tg-button>').firstElementChild as TgButton).updateComplete;
    expect(espiao).not.toHaveBeenCalled();
  });
});

describe('CT-18.13/17/18 aria no host', () => {
  it('aria-label e aria-describedby no host avisam e não são repassados', async () => {
    const espiao = aviso();
    const c = montar('<tg-button label="Ok" aria-label="Outro" aria-describedby="x"></tg-button>');
    const botao = c.firstElementChild as TgButton;
    await botao.updateComplete;
    const mensagens = espiao.mock.calls.map((a) => String(a[0]));
    expect(mensagens.some((m) => m.includes('aria-label') && m.includes('accessibleLabel'))).toBe(true);
    expect(mensagens.some((m) => m.includes('aria-describedby') && m.includes('accessibleDescription'))).toBe(true);
    const interno = botao.shadowRoot!.querySelector('button')!;
    expect(interno.hasAttribute('aria-label')).toBe(false);
    expect(interno.hasAttribute('aria-describedby')).toBe(false);
  });
  it('atributo adicionado depois também avisa, uma vez', async () => {
    const espiao = aviso();
    const botao = montar('<tg-button label="Ok"></tg-button>').firstElementChild as TgButton;
    await botao.updateComplete;
    botao.setAttribute('aria-label', 'a');
    await esperarMutacao();
    botao.setAttribute('aria-label', 'b');
    await esperarMutacao();
    expect(espiao.mock.calls.filter((a) => String(a[0]).includes('aria-label'))).toHaveLength(1);
  });
});
