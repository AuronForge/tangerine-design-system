import { LitElement, html } from 'lit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ControladorDeMensagens } from '../src/mensagens/controlador.js';

let renderizacoes = 0;
class ElementoDeRuntime extends LitElement {
  readonly textos = new ControladorDeMensagens(this);
  override render() {
    renderizacoes += 1;
    return html`<span id="t">${this.textos.t('passwordField.show')}</span>`;
  }
}
customElements.define('tg-teste-runtime', ElementoDeRuntime);

const TEXTO = { pt: 'Mostrar senha', en: 'Show password', es: 'Mostrar contraseña' } as const;
const criados: HTMLElement[] = [];
const langOriginal = document.documentElement.getAttribute('lang');
async function montar(pai: Element = document.body): Promise<ElementoDeRuntime> {
  const el = document.createElement('tg-teste-runtime') as ElementoDeRuntime;
  pai.append(el);
  criados.push(el);
  await el.updateComplete;
  return el;
}
const texto = (el: ElementoDeRuntime) => el.shadowRoot!.querySelector('#t')!.textContent;
/** Troca o lang do <html> e espera o observador e a renderização do Lit. */
async function trocar(el: ElementoDeRuntime, lang: string) {
  document.documentElement.setAttribute('lang', lang);
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
}

beforeEach(() => {
  renderizacoes = 0;
  document.documentElement.setAttribute('lang', 'pt-BR');
});
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  if (langOriginal === null) document.documentElement.removeAttribute('lang');
  else document.documentElement.setAttribute('lang', langOriginal);
});

describe('CT-14.01 troca do <html lang> em runtime', () => {
  it('re-renderiza no novo idioma sem recarregar', async () => {
    const el = await montar();
    expect(texto(el)).toBe(TEXTO.pt);
    await trocar(el, 'en');
    expect(texto(el)).toBe(TEXTO.en);
  });
  it('vale também para um componente dentro de outro shadow root', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    criados.push(host);
    const el = await montar(host.attachShadow({ mode: 'open' }) as unknown as Element);
    await trocar(el, 'es-419');
    expect(texto(el)).toBe(TEXTO.es);
  });
  it('remover o lang do <html> volta para a reserva pt', async () => {
    const el = await montar();
    await trocar(el, 'en');
    document.documentElement.removeAttribute('lang');
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(texto(el)).toBe(TEXTO.pt);
  });
});

describe('CT-14.02 ancestral intermediário', () => {
  it('a mudança não renderiza sozinha e vale na próxima renderização (limitação de arquitetura/11)', async () => {
    const pai = document.createElement('div');
    pai.setAttribute('lang', 'en');
    document.body.append(pai);
    criados.push(pai);
    const el = await montar(pai);
    expect(texto(el)).toBe(TEXTO.en);
    pai.setAttribute('lang', 'es');
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(texto(el)).toBe(TEXTO.en);
    el.requestUpdate();
    await el.updateComplete;
    expect(texto(el)).toBe(TEXTO.es);
  });
});

describe('CT-14.03 sem vazamento entre idiomas', () => {
  it('pt → en → es → pt mostra só o texto do idioma atual a cada passo', async () => {
    const el = await montar();
    for (const lang of ['pt', 'en', 'es', 'pt'] as const) {
      await trocar(el, lang);
      expect(texto(el)).toBe(TEXTO[lang]);
      for (const outro of Object.values(TEXTO)) if (outro !== TEXTO[lang]) expect(el.shadowRoot!.textContent).not.toContain(outro);
    }
  });
});

describe('ciclo de vida do observador', () => {
  it('trocar para outra variante do mesmo idioma não renderiza de novo', async () => {
    const el = await montar();
    const antes = renderizacoes;
    await trocar(el, 'pt-PT');
    expect(renderizacoes).toBe(antes);
  });
  it('componente desconectado deixa de ser atualizado e, ao reconectar, mostra o idioma atual', async () => {
    const el = await montar();
    el.remove();
    const antes = renderizacoes;
    await trocar(el, 'en');
    expect(renderizacoes).toBe(antes);
    document.body.append(el);
    await el.updateComplete;
    expect(texto(el)).toBe(TEXTO.en);
  });
  it('vários componentes compartilham a mesma observação e todos atualizam', async () => {
    const a = await montar();
    const b = await montar();
    await trocar(a, 'es');
    await b.updateComplete;
    expect(texto(a)).toBe(TEXTO.es);
    expect(texto(b)).toBe(TEXTO.es);
  });
});
