import { LitElement, html } from 'lit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ControladorDeMensagens } from '../src/mensagens/controlador.js';
import { limparMensagensGlobais, obterMensagem, type TangerinePartialMessages } from '../src/mensagens/mensagens.js';
import { setTangerineMessages } from '../src/index.js';

class ElementoDeMensagens extends LitElement {
  static override properties = { messages: { attribute: false } };
  declare messages: TangerinePartialMessages | undefined;
  readonly textos = new ControladorDeMensagens(this, () => this.messages);
  override render() {
    return html`<span id="mostrar">${this.textos.t('passwordField.show')}</span><span id="pagina">${this.textos.t('pagination.page', 3)}</span>`;
  }
}
customElements.define('tg-teste-mensagens', ElementoDeMensagens);

const criados: HTMLElement[] = [];
async function montar(lang?: string): Promise<ElementoDeMensagens> {
  const el = document.createElement('tg-teste-mensagens') as ElementoDeMensagens;
  if (lang) el.setAttribute('lang', lang);
  document.body.append(el);
  criados.push(el);
  await el.updateComplete;
  return el;
}
const texto = (el: ElementoDeMensagens, id: string) => el.shadowRoot!.querySelector(`#${id}`)!.textContent;

beforeEach(() => limparMensagensGlobais());
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  limparMensagensGlobais();
});

describe('CT-13.02 precedência em três níveis', () => {
  it('sem nada além do catálogo, vale o catálogo padrão do idioma', async () => {
    expect(texto(await montar('pt-BR'), 'mostrar')).toBe('Mostrar senha');
    expect(texto(await montar('en-US'), 'mostrar')).toBe('Show password');
    expect(texto(await montar('es-419'), 'mostrar')).toBe('Mostrar contraseña');
  });

  it('setTangerineMessages vale sobre o catálogo, só para o idioma dado', async () => {
    setTangerineMessages('en', { passwordField: { show: 'Reveal' } });
    expect(texto(await montar('en'), 'mostrar')).toBe('Reveal');
    expect(texto(await montar('pt'), 'mostrar')).toBe('Mostrar senha');
  });

  it('a propriedade messages vale sobre setTangerineMessages e sobre o catálogo', async () => {
    setTangerineMessages('pt', { passwordField: { show: 'Revelar' } });
    const el = await montar('pt');
    expect(texto(el, 'mostrar')).toBe('Revelar');
    el.messages = { passwordField: { show: 'Ver senha' } };
    await el.updateComplete;
    expect(texto(el, 'mostrar')).toBe('Ver senha');
    el.messages = undefined;
    await el.updateComplete;
    expect(texto(el, 'mostrar')).toBe('Revelar');
  });

  it('uma chave só trocada em um nível não mexe nas outras', async () => {
    const el = await montar('pt');
    el.messages = { passwordField: { show: 'Ver' } };
    await el.updateComplete;
    expect(el.textos.t('passwordField.hide')).toBe('Ocultar senha');
  });
});

describe('CT-13.04 textos com variáveis', () => {
  it('a função recebe o argumento, nos três idiomas', async () => {
    expect(texto(await montar('pt'), 'pagina')).toBe('Página 3');
    expect(texto(await montar('en'), 'pagina')).toBe('Page 3');
    expect(texto(await montar('es'), 'pagina')).toBe('Página 3');
  });

  it('o produto pode trocar a função', async () => {
    setTangerineMessages('en', { pagination: { page: (n) => `Pg. ${n}` } });
    expect(texto(await montar('en'), 'pagina')).toBe('Pg. 3');
  });
});

describe('segurança de setTangerineMessages', () => {
  it('uma chave __proto__ no objeto não altera o protótipo de nenhum objeto', () => {
    setTangerineMessages('pt', JSON.parse('{"__proto__":{"poluido":"sim"},"passwordField":{"__proto__":{"poluido":"sim"},"show":"Ver"}}'));
    expect(({} as Record<string, unknown>)['poluido']).toBeUndefined();
    expect(obterMensagem('pt', 'passwordField.show')).toBe('Ver');
  });

  it('chaves herdadas do Object.prototype não são lidas como texto', () => {
    expect(obterMensagem('pt', 'passwordField.constructor' as never)).toBe('passwordField.constructor');
  });
});

describe('propriedade messages não vira atributo HTML', () => {
  it('definir messages não cria atributo e o Lit não observa um atributo messages', async () => {
    const el = await montar('pt');
    el.messages = { passwordField: { show: 'Ver' } };
    await el.updateComplete;
    expect(el.hasAttribute('messages')).toBe(false);
    expect(ElementoDeMensagens.observedAttributes).not.toContain('messages');
  });
});

describe('reconexão', () => {
  it('um componente reinserido depois de uma mudança mostra o texto atual', async () => {
    const el = await montar('pt');
    el.remove();
    setTangerineMessages('pt', { passwordField: { show: 'Novo' } });
    document.body.append(el);
    await el.updateComplete;
    expect(texto(el, 'mostrar')).toBe('Novo');
  });
});

describe('CT-13.07 mesclagem de chamadas repetidas', () => {
  it('chaves diferentes se somam e a última vence na chave repetida', () => {
    setTangerineMessages('pt', { passwordField: { show: 'A' } });
    setTangerineMessages('pt', { passwordField: { hide: 'B' } });
    expect(obterMensagem('pt', 'passwordField.show')).toBe('A');
    expect(obterMensagem('pt', 'passwordField.hide')).toBe('B');
    setTangerineMessages('pt', { passwordField: { show: 'C' } });
    expect(obterMensagem('pt', 'passwordField.show')).toBe('C');
    expect(obterMensagem('pt', 'passwordField.hide')).toBe('B');
  });
});

describe('CT-13.08 componente já renderizado se atualiza', () => {
  it('setTangerineMessages re-renderiza sem recarregar nem mexer no componente', async () => {
    const el = await montar('pt');
    expect(texto(el, 'mostrar')).toBe('Mostrar senha');
    setTangerineMessages('pt', { passwordField: { show: 'Novo texto' } });
    await el.updateComplete;
    expect(texto(el, 'mostrar')).toBe('Novo texto');
  });

  it('um componente desconectado não é mais avisado', async () => {
    const el = await montar('pt');
    el.remove();
    setTangerineMessages('pt', { passwordField: { show: 'X' } });
    await el.updateComplete;
    expect(texto(el, 'mostrar')).toBe('Mostrar senha');
  });
});
