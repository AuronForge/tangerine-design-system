import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import tema from '../generated/tangerine.css?inline';
import temaB from '../test/fixtures/tema-b.css?inline';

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
    const padrao = Object.fromEntries(VARIAVEIS.map((v) => [v, variavel(v)]));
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
    const padrao = {
      claro: [variavel('--tg-color-action-primary'), variavel('--tg-radius-md'), variavel('--tg-font-family-text')],
    };
    const produto = injetar(temaB);
    try {
      raiz.setAttribute('data-tg-mode', 'light');
      expect(variavel('--tg-color-action-primary')).toBe('#315e48');
      expect(variavel('--tg-radius-md')).not.toBe(padrao.claro[1]);
      expect(variavel('--tg-font-family-text')).not.toBe(padrao.claro[2]);
      raiz.setAttribute('data-tg-mode', 'dark');
      expect(variavel('--tg-color-action-primary')).toBe('#5fa27f');
      // O que o tema B não declara continua do padrão.
      expect(variavel('--tg-color-surface')).toBe('#121619');
    } finally {
      produto.remove();
    }
  });
});
