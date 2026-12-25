/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import * as publico from '../src/text.js';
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
const estiloDe = (t: TgText) => getComputedStyle(internoDe(t));
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

function comTokens(): void {
  const estilo = document.createElement('style');
  estilo.textContent = tokensCss;
  document.head.append(estilo);
  criados.push(estilo);
}

describe('DA-43a contrato do <tg-text>', () => {
  it('registra a tag, exporta pelo agregado e tem os padrões do contrato', async () => {
    const avisos = vigiarAvisos();
    expect(customElements.get('tg-text')).toBe(TgText);
    expect(TgTextDoAgregado).toBe(TgText);
    expect(Object.keys(publico)).toEqual(['TgText']);
    const texto = await criar('<tg-text>Olá</tg-text>');
    expect([texto.size, texto.weight, texto.font, texto.tone, texto.as]).toEqual(['md', 'regular', 'text', 'primary', 'p']);
    expect(internoDe(texto).localName).toBe('p');
    expect(texto.textContent).toBe('Olá');
    expect(avisos).not.toHaveBeenCalled();
  });

  it('não existe mais a propriedade variant', async () => {
    vigiarAvisos();
    const texto = await criar('<tg-text variant="caption">T</tg-text>');
    expect('variant' in texto).toBe(false);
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
    ['size', 'enorme', 'md'],
    ['weight', 'pesado', 'regular'],
    ['font', 'serif', 'text'],
    ['as', 'div', 'p'],
    ['tone', 'vermelho', 'primary'],
  ])('%s="%s" volta para "%s" e avisa', async (nome, valor, padrao) => {
    const avisos = vigiarAvisos();
    const texto = await criar(`<tg-text ${nome}="${valor}">T</tg-text>`);
    expect((texto as unknown as Record<string, string>)[nome]).toBe(padrao);
    expect(avisos.mock.calls.some(([m]) => String(m).includes(`${nome}="${valor}"`))).toBe(true);
  });

  it.each(['size', 'weight', 'font', 'as', 'tone'])('%s inválido por propriedade também volta ao padrão e avisa', async (nome) => {
    const avisos = vigiarAvisos();
    const texto = await criar('<tg-text>T</tg-text>');
    (texto as unknown as Record<string, string>)[nome] = 'x';
    await texto.updateComplete;
    expect(avisos.mock.calls.some(([m]) => String(m).includes(`${nome}="x"`))).toBe(true);
  });

  it('os eixos usam os tokens: tamanho, peso, fonte e tom, em todas as combinações', async () => {
    vigiarAvisos();
    comTokens();
    const tamanhos = { xs: '12px', sm: '14px', md: '16px', lg: '18px' };
    const pesos = { regular: '400', medium: '500', semibold: '600', bold: '700' };
    const secundaria = 'rgb(74, 80, 87)';
    const primaria = 'rgb(18, 22, 25)';
    for (const [tamanho, px] of Object.entries(tamanhos)) {
      for (const [peso, valor] of Object.entries(pesos)) {
        for (const fonte of ['text', 'mono']) {
          for (const tom of ['primary', 'secondary']) {
            const texto = await criar(`<tg-text size="${tamanho}" weight="${peso}" font="${fonte}" tone="${tom}">T</tg-text>`);
            const estilo = estiloDe(texto);
            expect([estilo.fontSize, estilo.fontWeight, estilo.color]).toEqual([px, valor, tom === 'primary' ? primaria : secundaria]);
            expect(estilo.fontFamily.includes('Mono')).toBe(fonte === 'mono');
          }
        }
      }
    }
  });

  it('a altura de linha é a do corpo, em qualquer tamanho', async () => {
    vigiarAvisos();
    comTokens();
    for (const tamanho of ['xs', 'sm', 'md', 'lg']) {
      const texto = await criar(`<tg-text size="${tamanho}">T</tg-text>`);
      const estilo = estiloDe(texto);
      expect(parseFloat(estilo.lineHeight) / parseFloat(estilo.fontSize)).toBeCloseTo(1.5, 5);
    }
  });

  it('atributo removido volta ao padrão, sem aviso, e o part text é o elemento interno', async () => {
    const avisos = vigiarAvisos();
    const texto = await criar('<tg-text size="xs" weight="bold" font="mono" tone="secondary">T</tg-text>');
    for (const nome of ['size', 'weight', 'font', 'tone']) texto.removeAttribute(nome);
    await texto.updateComplete;
    expect([texto.size, texto.weight, texto.font, texto.tone]).toEqual(['md', 'regular', 'text', 'primary']);
    expect(internoDe(texto).getAttribute('part')).toBe('text');
    expect(avisos).not.toHaveBeenCalled();
  });
});
