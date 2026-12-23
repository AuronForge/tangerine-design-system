import { LitElement, html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { ControladorDeIdioma } from '../src/idioma/controlador.js';
import { formatarData, formatarNumero } from '../src/idioma/formatacao.js';

class ElementoDeFormatacao extends LitElement {
  readonly idiomaCtl = new ControladorDeIdioma(this);
  override render() {
    return html`<span id="n">${this.idiomaCtl.numero(1234.5)}</span><span id="d">${this.idiomaCtl.data(new Date(Date.UTC(2026, 11, 23, 12)), { dateStyle: 'medium', timeZone: 'UTC' })}</span>`;
  }
}
customElements.define('tg-teste-formatacao', ElementoDeFormatacao);

const criados: HTMLElement[] = [];
const langOriginal = document.documentElement.getAttribute('lang');
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  if (langOriginal === null) document.documentElement.removeAttribute('lang');
  else document.documentElement.setAttribute('lang', langOriginal);
});

async function montar(lang: string) {
  const el = document.createElement('tg-teste-formatacao') as ElementoDeFormatacao;
  el.setAttribute('lang', lang);
  document.body.append(el);
  criados.push(el);
  await el.updateComplete;
  return el;
}
const lido = (el: ElementoDeFormatacao, id: string) => el.shadowRoot!.querySelector(`#${id}`)!.textContent;

describe('CT-15.03 formatação com Intl no idioma ativo', () => {
  it.each([
    ['pt', '1.234,5'],
    ['en', '1,234.5'],
    ['es', '1,234.5'],
  ] as const)('número em %s', (idioma, esperado) => {
    expect(formatarNumero(idioma, 1234.5)).toBe(esperado);
  });

  it('data segue o idioma', () => {
    const d = new Date(Date.UTC(2026, 11, 23, 12));
    const op = { dateStyle: 'long', timeZone: 'UTC' } as const;
    expect(formatarData('pt', d, op)).toBe('23 de dezembro de 2026');
    expect(formatarData('en', d, op)).toBe('December 23, 2026');
    expect(formatarData('es', d, op)).toBe('23 de diciembre de 2026');
  });

  it('um componente formata com o idioma do <html>', async () => {
    document.documentElement.setAttribute('lang', 'en');
    const el = document.createElement('tg-teste-formatacao') as ElementoDeFormatacao;
    document.body.append(el);
    criados.push(el);
    await el.updateComplete;
    expect(lido(el, 'n')).toBe('1,234.5');
  });

  it('o lang do próprio componente vale sobre o do <html>', async () => {
    document.documentElement.setAttribute('lang', 'en');
    expect(lido(await montar('es'), 'n')).toBe('1,234.5');
    expect(lido(await montar('pt-BR'), 'd')).toMatch(/dez/);
  });
});
