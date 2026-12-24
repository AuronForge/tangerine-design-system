import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgText } from '../src/text.js';
import { TgText as TgTextDoAgregado } from '../src/index.js';

const criados: HTMLElement[] = [];
async function criar(html: string): Promise<TgText> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = html;
  document.body.append(conteiner);
  criados.push(conteiner);
  const texto = conteiner.querySelector('tg-text')!;
  await texto.updateComplete;
  return texto;
}
const internoDe = (t: TgText) => t.shadowRoot!.querySelector('[part="text"]')!;
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('DA-43 contrato do <tg-text>', () => {
  it('registra a tag, exporta pelo agregado e tem os padrões do contrato', async () => {
    const avisos = vigiarAvisos();
    expect(customElements.get('tg-text')).toBe(TgText);
    expect(TgTextDoAgregado).toBe(TgText);
    const texto = await criar('<tg-text>Olá</tg-text>');
    expect([texto.variant, texto.as, texto.tone]).toEqual(['body', 'p', 'primary']);
    expect(internoDe(texto).localName).toBe('p');
    expect(texto.textContent).toBe('Olá');
    expect(avisos).not.toHaveBeenCalled();
  });

  it('as="span" renderiza <span> e o host fica em linha, dentro de um parágrafo', async () => {
    vigiarAvisos();
    const texto = await criar('<p>Antes <tg-text as="span">no meio</tg-text> depois</p>');
    expect(internoDe(texto).localName).toBe('span');
    expect(getComputedStyle(texto).display).toBe('inline');
  });

  it('as="p" deixa o host em bloco', async () => {
    vigiarAvisos();
    const texto = await criar('<tg-text>Parágrafo</tg-text>');
    expect(getComputedStyle(texto).display).toBe('block');
  });

  it.each([
    ['variant', 'enorme', 'body'],
    ['as', 'div', 'p'],
    ['tone', 'vermelho', 'primary'],
  ])('%s="%s" volta para "%s" e avisa', async (nome, valor, padrao) => {
    const avisos = vigiarAvisos();
    const texto = await criar(`<tg-text ${nome}="${valor}">T</tg-text>`);
    expect((texto as unknown as Record<string, string>)[nome]).toBe(padrao);
    expect(avisos.mock.calls.some(([m]) => String(m).includes(`${nome}="${valor}"`))).toBe(true);
  });

  it('valor inválido por propriedade também volta ao padrão e avisa', async () => {
    const avisos = vigiarAvisos();
    const texto = await criar('<tg-text>T</tg-text>');
    (texto as unknown as Record<string, string>).variant = 'x';
    await texto.updateComplete;
    expect(texto.variant).toBe('body');
    expect(avisos).toHaveBeenCalled();
  });

  it.each(['body', 'body-sm', 'caption', 'label'] as const)('variant="%s" reflete como atributo e aplica o part text', async (variante) => {
    vigiarAvisos();
    const texto = await criar(`<tg-text variant="${variante}">T</tg-text>`);
    expect(texto.getAttribute('variant')).toBe(variante);
    expect(internoDe(texto).getAttribute('part')).toBe('text');
  });

  it('atributo removido volta ao padrão, sem aviso', async () => {
    const avisos = vigiarAvisos();
    const texto = await criar('<tg-text variant="caption" tone="secondary">T</tg-text>');
    texto.removeAttribute('variant');
    texto.removeAttribute('tone');
    await texto.updateComplete;
    expect([texto.variant, texto.tone]).toEqual(['body', 'primary']);
    expect(avisos).not.toHaveBeenCalled();
  });
});
