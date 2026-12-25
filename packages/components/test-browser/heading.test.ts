/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import * as publico from '../src/heading.js';
import { TgHeading } from '../src/heading.js';
import { TAMANHO_POR_NIVEL } from '../src/heading/heading.js';
import { TgHeading as TgHeadingDoAgregado } from '../src/index.js';

const criados: HTMLElement[] = [];
async function criar(html: string): Promise<TgHeading> {
  const conteiner = document.createElement('div');
  conteiner.innerHTML = html;
  document.body.append(conteiner);
  criados.push(conteiner);
  const titulo = conteiner.querySelector('tg-heading')!;
  await titulo.updateComplete;
  return titulo;
}
const internoDe = (t: TgHeading) => t.shadowRoot!.querySelector('[part="heading"]')!;
const vigiarAvisos = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('DA-43 contrato do <tg-heading>', () => {
  it('registra a tag e exporta pelo agregado', () => {
    expect(customElements.get('tg-heading')).toBe(TgHeading);
    expect(TgHeadingDoAgregado).toBe(TgHeading);
  });

  it.each([1, 2, 3, 4, 5, 6])('level=%i renderiza um <hN> nativo, sem role nem aria-level, com o texto no light DOM', async (nivel) => {
    const avisos = vigiarAvisos();
    const titulo = await criar(`<tg-heading level="${nivel}">Título</tg-heading>`);
    expect(internoDe(titulo).localName).toBe(`h${nivel}`);
    expect(internoDe(titulo).getAttribute('role')).toBeNull();
    expect(titulo.getAttribute('role')).toBeNull();
    expect(titulo.textContent).toBe('Título');
    expect(internoDe(titulo).querySelector('slot')).not.toBeNull();
    expect(avisos).not.toHaveBeenCalled();
  });

  it('sem level, vale 2 e avisa; com a propriedade level, não avisa', async () => {
    const avisos = vigiarAvisos();
    const sem = await criar('<tg-heading>Sem nível</tg-heading>');
    expect(sem.level).toBe(2);
    expect(internoDe(sem).localName).toBe('h2');
    expect(avisos).toHaveBeenCalledTimes(1);
    expect(avisos.mock.calls[0]![0]).toContain('sem level');

    avisos.mockClear();
    const proprio = document.createElement('tg-heading');
    proprio.level = 3;
    document.body.append(proprio);
    criados.push(proprio);
    await proprio.updateComplete;
    expect(internoDe(proprio).localName).toBe('h3');
    expect(avisos).not.toHaveBeenCalled();
  });

  it.each(['0', '7', 'x', '2.5', ''])('level="%s" volta para 2 e avisa', async (valor) => {
    const avisos = vigiarAvisos();
    const titulo = await criar(`<tg-heading level="${valor}">T</tg-heading>`);
    expect(titulo.level).toBe(2);
    expect(internoDe(titulo).localName).toBe('h2');
    expect(avisos.mock.calls.some(([m]) => String(m).includes('é inválido') || String(m).includes('sem level'))).toBe(true);
  });

  it('level muda depois de criado e reflete como atributo', async () => {
    vigiarAvisos();
    const titulo = await criar('<tg-heading level="1">T</tg-heading>');
    titulo.level = 4;
    await titulo.updateComplete;
    expect(internoDe(titulo).localName).toBe('h4');
    expect(titulo.getAttribute('level')).toBe('4');
  });

  it('o tamanho visual é independente do nível e o padrão segue o mapa do contrato', async () => {
    vigiarAvisos();
    const estilo = document.createElement('style');
    estilo.textContent = tokensCss;
    document.head.append(estilo);
    criados.push(estilo);
    const tamanhoDe = (t: TgHeading) => getComputedStyle(internoDe(t)).fontSize;
    expect(TAMANHO_POR_NIVEL).toEqual({
      1: '5xl',
      2: '4xl',
      3: '3xl',
      4: '2xl',
      5: 'xl',
      6: 'lg',
    });
    const px = {
      1: '52px',
      2: '40px',
      3: '32px',
      4: '24px',
      5: '20px',
      6: '18px',
    };
    for (const [nivel, esperado] of Object.entries(px)) {
      const titulo = await criar(`<tg-heading level="${nivel}">T</tg-heading>`);
      expect(tamanhoDe(titulo)).toBe(esperado);
    }
    const grandeEPequeno = await criar('<tg-heading level="1" size="sm">T</tg-heading>');
    expect(internoDe(grandeEPequeno).localName).toBe('h1');
    expect(tamanhoDe(grandeEPequeno)).toBe('14px');
    const pequenoEGrande = await criar('<tg-heading level="6" size="3xl">T</tg-heading>');
    expect(internoDe(pequenoEGrande).localName).toBe('h6');
    expect(tamanhoDe(pequenoEGrande)).toBe('32px');
  });

  it('size inválido volta para o padrão do nível e avisa', async () => {
    const avisos = vigiarAvisos();
    const titulo = await criar('<tg-heading level="3" size="enorme">T</tg-heading>');
    expect(internoDe(titulo).classList.contains('t-3xl')).toBe(true);
    expect(titulo.size).toBeUndefined();
    expect(avisos.mock.calls.some(([m]) => String(m).includes('size="enorme"'))).toBe(true);
  });

  it('size removido volta ao padrão do nível, sem aviso', async () => {
    const avisos = vigiarAvisos();
    const titulo = await criar('<tg-heading level="2" size="xs">T</tg-heading>');
    titulo.removeAttribute('size');
    await titulo.updateComplete;
    expect(internoDe(titulo).classList.contains('t-4xl')).toBe(true);
    expect(avisos).not.toHaveBeenCalled();
  });

  it('o part heading expõe o <hN> e o host não tem margem', async () => {
    vigiarAvisos();
    const titulo = await criar('<tg-heading level="2">T</tg-heading>');
    expect(internoDe(titulo).getAttribute('part')).toBe('heading');
    expect(getComputedStyle(internoDe(titulo)).marginTop).toBe('0px');
    expect(getComputedStyle(titulo).display).toBe('block');
  });

  it('o mapa de tamanho por nível não faz parte da API pública', () => {
    expect(Object.keys(publico)).toEqual(['TgHeading']);
  });

  it('tone secondary usa a cor secundária de texto e tone inválido volta para primary com aviso', async () => {
    const avisos = vigiarAvisos();
    const estilo = document.createElement('style');
    estilo.textContent = tokensCss;
    document.head.append(estilo);
    criados.push(estilo);
    const primario = await criar('<tg-heading level="2">T</tg-heading>');
    const secundario = await criar('<tg-heading level="2" tone="secondary">T</tg-heading>');
    expect(getComputedStyle(internoDe(primario)).color).toBe('rgb(18, 22, 25)');
    expect(getComputedStyle(internoDe(secundario)).color).toBe('rgb(74, 80, 87)');
    expect(avisos).not.toHaveBeenCalled();
    const invalido = await criar('<tg-heading level="2" tone="vermelho">T</tg-heading>');
    expect(invalido.tone).toBe('primary');
    expect(avisos.mock.calls.some(([m]) => String(m).includes('tone="vermelho"'))).toBe(true);
  });
});
