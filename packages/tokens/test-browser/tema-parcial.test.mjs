import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import tema from '../generated/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';

const raiz = document.documentElement;
const injetar = (css) => {
  const estilo = document.createElement('style');
  estilo.textContent = css;
  document.head.append(estilo);
  return estilo;
};
const variavel = (nome) => getComputedStyle(raiz).getPropertyValue(nome).trim();
const VARIAVEIS = [...tema.matchAll(/(--tg-[a-z0-9-]+):/g)].map((m) => m[1]);

beforeAll(() => injetar(tema));
afterEach(() => raiz.removeAttribute('data-tg-mode'));

describe('CT-10.01: tema parcial', () => {
  it('uma folha com uma variável muda só ela; o restante do padrão permanece', () => {
    // O padrão precisa estar de fato carregado: valores conhecidos, não só o que a própria folha devolve.
    raiz.setAttribute('data-tg-mode', 'light'); // os valores conhecidos abaixo são do modo claro, mesmo com o navegador em modo escuro
    expect(VARIAVEIS.length).toBeGreaterThan(50);
    expect(variavel('--tg-color-surface')).toBe('#ffffff');
    expect(variavel('--tg-color-action-primary')).toBe('#b3560a');
    expect(variavel('--tg-radius-md')).toBe('8px');
    expect(variavel('--tg-space-4')).toBe('16px');
    const padrao = Object.fromEntries(VARIAVEIS.map((v) => [v, variavel(v)]));
    for (const v of VARIAVEIS) expect(padrao[v], v).not.toBe('');
    const produto = injetar(':root { --tg-color-action-primary: #123456; }');
    try {
      expect(variavel('--tg-color-action-primary')).toBe('#123456');
      for (const v of VARIAVEIS.filter((n) => n !== '--tg-color-action-primary')) expect(variavel(v), v).toBe(padrao[v]);
    } finally {
      produto.remove();
    }
  });
});

describe('CT-10.03: tema B', () => {
  it('troca a primária, o raio e a tipografia, nos dois modos', () => {
    const padrao = { raio: variavel('--tg-radius-md'), fonte: variavel('--tg-font-family-text') };
    const RAIO_B = '12px';
    const FONTE_B = 'Georgia, "Times New Roman", serif';
    const produto = injetar(temaB);
    try {
      raiz.setAttribute('data-tg-mode', 'light');
      expect(variavel('--tg-color-action-primary')).toBe('#315e48');
      expect(variavel('--tg-color-focus-ring')).toBe('#1b3428');
      expect(variavel('--tg-radius-lg')).toBe('16px');
      expect(variavel('--tg-radius-md')).toBe(RAIO_B);
      expect(variavel('--tg-font-family-text')).toBe(FONTE_B);
      expect(RAIO_B).not.toBe(padrao.raio);
      expect(FONTE_B).not.toBe(padrao.fonte);
      raiz.setAttribute('data-tg-mode', 'dark');
      expect(variavel('--tg-color-action-primary')).toBe('#5fa27f');
      expect(variavel('--tg-color-focus-ring')).toBe('#a7d9be');
      // Raio e tipografia valem nos dois modos (declarados só no bloco claro, que não depende do modo).
      expect(variavel('--tg-radius-md')).toBe(RAIO_B);
      expect(variavel('--tg-font-family-text')).toBe(FONTE_B);
      // O que o tema B não declara continua do padrão.
      expect(variavel('--tg-color-surface')).toBe('#121619');
    } finally {
      produto.remove();
    }
  });
});
