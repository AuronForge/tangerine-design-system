import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cdp } from 'vitest/browser';
import tema from '../generated/tangerine.css?inline';

const raiz = document.documentElement;
const cor = (variavel) => {
  const sonda = document.createElement('div');
  sonda.style.color = `var(${variavel})`;
  document.body.append(sonda);
  const valor = getComputedStyle(sonda).color;
  sonda.remove();
  return valor;
};
const esquema = () => getComputedStyle(raiz).colorScheme;
const preferir = (valor) =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: valor }] });
const injetar = (css) => {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  return estilo;
};

const CLARO = 'rgb(255, 255, 255)';
let estiloTema;

beforeAll(() => {
  estiloTema = injetar(tema);
});
afterEach(async () => {
  raiz.removeAttribute('data-tg-mode');
  await preferir('light');
});

describe('CT-09.03: troca de modo em tempo de execução', () => {
  it('data-tg-mode troca fundo e texto na hora, sem recarregar', () => {
    const navegacoes = performance.getEntriesByType('navigation').length;
    raiz.setAttribute('data-tg-mode', 'light');
    const fundoClaro = cor('--tg-color-surface');
    const textoClaro = cor('--tg-color-text-primary');
    raiz.setAttribute('data-tg-mode', 'dark');
    expect(cor('--tg-color-surface')).not.toBe(fundoClaro);
    expect(cor('--tg-color-text-primary')).not.toBe(textoClaro);
    expect(performance.getEntriesByType('navigation').length).toBe(navegacoes);
  });
});

describe('CT-09.02: color-scheme acompanha o modo', () => {
  it('claro, escuro e automático', async () => {
    raiz.setAttribute('data-tg-mode', 'light');
    expect(esquema()).toBe('light');
    raiz.setAttribute('data-tg-mode', 'dark');
    expect(esquema()).toBe('dark');
    raiz.removeAttribute('data-tg-mode');
    expect(esquema()).toBe('light');
    await preferir('dark');
    expect(esquema()).toBe('dark');
  });
});

describe('CT-09.05: escuro automático', () => {
  it('sistema escuro e sem data-tg-mode aplica o escuro', async () => {
    expect(cor('--tg-color-surface')).toBe(CLARO);
    await preferir('dark');
    expect(cor('--tg-color-surface')).not.toBe(CLARO);
  });
  it('data-tg-mode="light" vence o sistema escuro', async () => {
    await preferir('dark');
    raiz.setAttribute('data-tg-mode', 'light');
    expect(cor('--tg-color-surface')).toBe(CLARO);
  });
});

describe('cascata com o tema do produto (doc 07)', () => {
  it('[data-tg-mode="dark"] do produto vence o escuro automático do sistema', async () => {
    const produto = injetar('[data-tg-mode="dark"] { --tg-color-surface: rgb(1, 2, 3); }');
    try {
      await preferir('dark');
      raiz.setAttribute('data-tg-mode', 'dark');
      expect(cor('--tg-color-surface')).toBe('rgb(1, 2, 3)');
    } finally {
      produto.remove();
    }
  });
  it('cor sobrescrita só no bloco claro do produto vale nos dois modos', async () => {
    const produto = injetar(':root { --tg-color-surface: rgb(9, 8, 7); }');
    try {
      raiz.setAttribute('data-tg-mode', 'light');
      expect(cor('--tg-color-surface')).toBe('rgb(9, 8, 7)');
      await preferir('dark');
      raiz.removeAttribute('data-tg-mode');
      expect(cor('--tg-color-surface')).toBe('rgb(9, 8, 7)');
    } finally {
      produto.remove();
    }
  });
});
