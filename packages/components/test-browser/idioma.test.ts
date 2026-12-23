import { LitElement, html } from 'lit';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ControladorDeIdioma } from '../src/idioma/controlador.js';
import { encontrarLang, normalizarIdioma, resolverIdioma } from '../src/idioma/idioma.js';

class ElementoDeTeste extends LitElement {
  readonly idiomaCtl = new ControladorDeIdioma(this);
  render() {
    return html`<slot></slot><span id="interno"></span>`;
  }
}
customElements.define('tg-teste-idioma', ElementoDeTeste);

const criados: HTMLElement[] = [];
const htmlLangOriginal = document.documentElement.getAttribute('lang');
function montar(htmlStr: string): HTMLElement {
  const c = document.createElement('div');
  c.innerHTML = htmlStr;
  document.body.append(c);
  criados.push(c);
  return c;
}
beforeEach(() => document.documentElement.removeAttribute('lang'));
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  if (htmlLangOriginal === null) document.documentElement.removeAttribute('lang');
  else document.documentElement.setAttribute('lang', htmlLangOriginal);
});

describe('CT-12.04 normalização', () => {
  it.each([
    ['pt-BR', 'pt'],
    ['en-US', 'en'],
    ['es-419', 'es'],
    ['PT-br', 'pt'],
    ['en', 'en'],
    ['es_AR', 'es'],
  ])('%s → %s', (entrada, esperado) => {
    expect(normalizarIdioma(entrada)).toBe(esperado);
  });
});

describe('CT-12.05 reserva pt-BR', () => {
  it.each(['fr-FR', 'de', 'zh-Hans', '', '  ', 'xx-pt'])('"%s" cai em pt', (entrada) => {
    expect(normalizarIdioma(entrada)).toBe('pt');
  });
  it('ausente cai em pt', () => {
    expect(normalizarIdioma(undefined)).toBe('pt');
    expect(normalizarIdioma(null)).toBe('pt');
  });
  it('sem lang em lugar nenhum cai em pt', () => {
    const el = montar('<span></span>').firstElementChild!;
    expect(resolverIdioma(el)).toBe('pt');
  });
  it('idioma sem catálogo no ancestral cai em pt, sem consultar o <html>', () => {
    document.documentElement.setAttribute('lang', 'en');
    const el = montar('<div lang="fr-FR"><span></span></div>').querySelector('span')!;
    expect(resolverIdioma(el)).toBe('pt');
  });
});

describe('CT-12.01 ancestral mais próximo', () => {
  it('usa o lang do ancestral', () => {
    const el = montar('<div lang="en"><section><span></span></section></div>').querySelector('span')!;
    expect(resolverIdioma(el)).toBe('en');
  });
  it('o ancestral mais próximo vence o mais distante e o <html>', () => {
    document.documentElement.setAttribute('lang', 'pt-BR');
    const el = montar('<div lang="en"><p lang="es-419"><span></span></p></div>').querySelector('span')!;
    expect(resolverIdioma(el)).toBe('es');
  });
  it('o próprio elemento conta', () => {
    const el = montar('<span lang="en-US"></span>').firstElementChild!;
    expect(resolverIdioma(el)).toBe('en');
  });
  it('lang vazio é uma declaração, como no HTML: a busca para ali e o idioma cai na reserva', () => {
    const el = montar('<div lang="es"><p lang=""><span></span></p></div>').querySelector('span')!;
    expect(encontrarLang(el)).toBe('');
    expect(resolverIdioma(el)).toBe('pt');
  });
  it('<html lang=""> também cai na reserva', () => {
    document.documentElement.setAttribute('lang', '');
    expect(resolverIdioma(montar('<span></span>').firstElementChild!)).toBe('pt');
  });
});

describe('CT-12.02 shadow roots', () => {
  function sombra(host: Element, conteudo: string): ShadowRoot {
    const raiz = host.attachShadow({ mode: 'open' });
    raiz.innerHTML = conteudo;
    return raiz;
  }
  it('atravessa um shadow root até o host com lang', () => {
    const host = montar('<div lang="es-419"></div>').firstElementChild!;
    const raiz = sombra(host, '<span></span>');
    expect(resolverIdioma(raiz.querySelector('span')!)).toBe('es');
  });
  it('atravessa shadow roots aninhados', () => {
    const externo = montar('<div lang="es-419"></div>').firstElementChild!;
    const raizExterna = sombra(externo, '<div class="meio"></div>');
    const raizInterna = sombra(raizExterna.querySelector('.meio')!, '<span></span>');
    expect(resolverIdioma(raizInterna.querySelector('span')!)).toBe('es');
  });
  it('o lang dentro do shadow root vence o do host', () => {
    const host = montar('<div lang="es"></div>').firstElementChild!;
    const raiz = sombra(host, '<p lang="en"><span></span></p>');
    expect(resolverIdioma(raiz.querySelector('span')!)).toBe('en');
  });
  it('sem lang no caminho, chega ao <html> pelos shadow roots', () => {
    document.documentElement.setAttribute('lang', 'en-US');
    const host = montar('<div></div>').firstElementChild!;
    const raiz = sombra(host, '<span></span>');
    expect(resolverIdioma(raiz.querySelector('span')!)).toBe('en');
  });
});

describe('CT-12.03 <html>', () => {
  it.each([
    ['pt-BR', 'pt'],
    ['en-US', 'en'],
    ['es-419', 'es'],
    ['fr', 'pt'],
  ])('<html lang="%s"> → %s', (lang, esperado) => {
    document.documentElement.setAttribute('lang', lang);
    const el = montar('<span></span>').firstElementChild!;
    expect(resolverIdioma(el)).toBe(esperado);
  });
});

describe('CT-12.02 raiz de outro realm', () => {
  it('atravessa o shadow root de um nó criado em outro documento (sem instanceof)', async () => {
    const quadro = document.createElement('iframe');
    document.body.append(quadro);
    criados.push(quadro);
    const doc = quadro.contentDocument!;
    const host = doc.createElement('div');
    host.setAttribute('lang', 'es');
    doc.body.append(host);
    const raiz = host.attachShadow({ mode: 'open' });
    raiz.innerHTML = '<span></span>';
    expect(resolverIdioma(raiz.querySelector('span')!)).toBe('es');
  });
});

describe('controlador reativo', () => {
  it('um componente Lit lê o idioma do ancestral e do <html>', async () => {
    const c = montar('<div lang="en"><tg-teste-idioma></tg-teste-idioma></div>');
    const comp = c.querySelector('tg-teste-idioma') as ElementoDeTeste;
    await comp.updateComplete;
    expect(comp.idiomaCtl.idioma).toBe('en');
    c.firstElementChild!.setAttribute('lang', 'es-419');
    expect(comp.idiomaCtl.idioma).toBe('es');
    c.firstElementChild!.removeAttribute('lang');
    document.documentElement.setAttribute('lang', 'en');
    expect(comp.idiomaCtl.idioma).toBe('en');
  });
  it('um componente Lit dentro de outro shadow root', async () => {
    const host = montar('<div lang="es"></div>').firstElementChild!;
    const raiz = host.attachShadow({ mode: 'open' });
    const comp = document.createElement('tg-teste-idioma') as ElementoDeTeste;
    raiz.append(comp);
    await comp.updateComplete;
    expect(comp.idiomaCtl.idioma).toBe('es');
  });
});
