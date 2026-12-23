/// <reference types="@vitest/browser-playwright" />
/// <reference types="vite/client" />
import { afterEach, describe, expect, it } from 'vitest';
import tokensCss from '@auronforge/tangerine-tokens/tangerine.css?inline';
import temaB from 'tangerine-fixtures/tema-b.css?inline';
import primariaAClaro from 'tangerine-fixtures/referencias-v03/button-hist-19-v0.3-tema-claro.png?url';
import primariaAEscuro from 'tangerine-fixtures/referencias-v03/button-hist-19-v0.3-tema-a-escuro.png?url';
import primariaBClaro from 'tangerine-fixtures/referencias-v03/button-hist-19-v0.3-tema-b-claro.png?url';
import primariaBEscuro from 'tangerine-fixtures/referencias-v03/button-hist-19-v0.3-tema-b-escuro.png?url';

// HIST-23, CT-23.09 e CT-23.10 (adiados da HIST-19), segunda asserção da regressão visual (a primeira é o diff por pixel das
// referências geradas no CI, em button-visual.test.ts). Aqui o componente é comparado com os desenhos aprovados:
//  - cor primária (filled): as quatro referências v0.3 (Tema A e B, claro e escuro), que não mudaram com a HIST-36;
//  - cores secundária e terciária: as grades da HIST-36 aprovadas pela Product Designer, em apps/docs/public/componentes/button/.
// As referências v0.3 são exportação do Figma (fonte e antialias diferentes), então a comparação é por medida: a altura do botão
// e a cor de preenchimento de cada tamanho e estado, contra o token resolvido pelo componente. Roda só no Chromium (decisão com a QA).
const grades = import.meta.glob('../../../apps/docs/public/componentes/button/grade-*.png', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const grade = (arquivo: string): string => {
  const url = grades[`../../../apps/docs/public/componentes/button/${arquivo}.png`];
  if (!url) throw new Error(`grade ausente: ${arquivo}`);
  return url;
};

const ESCALA = 2; // referências e grades têm densidade 2x
const ALTURAS = [32, 40, 48]; // sm, md, lg (px CSS)
const TOLERANCIA = 4; // diferença máxima por canal (exportação do Figma e perfil de cor)
const ehChromium = /chrom/i.test(navigator.userAgent) && !/firefox/i.test(navigator.userAgent);

type Rgb = [number, number, number];
interface Imagem {
  largura: number;
  altura: number;
  px: (x: number, y: number) => Rgb;
}
async function carregar(url: string): Promise<Imagem> {
  const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' });
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0);
  const dados = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
  return { largura: bmp.width, altura: bmp.height, px: (x, y) => [dados[(y * bmp.width + x) * 4]!, dados[(y * bmp.width + x) * 4 + 1]!, dados[(y * bmp.width + x) * 4 + 2]!] };
}
const distancia = (a: Rgb, b: Rgb): number => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
/** Soma das diferenças por canal: separa o preenchimento do fundo da página mesmo quando as duas cores são próximas. */
const soma = (a: Rgb, b: Rgb): number => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  document.documentElement.removeAttribute('data-tg-mode');
});
function preparar(css: string, modo: 'light' | 'dark'): void {
  for (const texto of css ? [tokensCss, css] : [tokensCss]) {
    const estilo = document.createElement('style');
    estilo.textContent = texto;
    document.head.append(estilo);
    criados.push(estilo);
  }
  document.documentElement.setAttribute('data-tg-mode', modo);
}
/** Token resolvido para rgb, como o componente o enxerga. */
function token(nome: string): Rgb {
  const sonda = document.createElement('span');
  sonda.style.color = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  document.body.append(sonda);
  const m = getComputedStyle(sonda).color.match(/[\d.]+/g)!;
  sonda.remove();
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

/** Faixas verticais (início e fim) onde a coluna x difere do fundo por mais que o limiar: uma por linha de botões. */
function faixas(img: Imagem, x: number, fundo: Rgb, de = 0): Array<[number, number]> {
  const saida: Array<[number, number]> = [];
  let inicio = -1;
  for (let y = de; y < img.altura; y++) {
    const diferente = soma(img.px(x, y), fundo) > 6;
    if (diferente && inicio < 0) inicio = y;
    if (!diferente && inicio >= 0) {
      if (y - inicio >= 60) saida.push([inicio, y - 1]);
      inicio = -1;
    }
  }
  return saida;
}

type Estado = 'default' | 'hover' | 'pressed' | 'focus' | 'disabled';
const ESTADOS: Estado[] = ['default', 'hover', 'pressed', 'focus', 'disabled'];

describe.skipIf(!ehChromium)('CT-23.09 cor primária (filled) contra as referências v0.3', () => {
  const casos = [
    { nome: 'Tema A claro', url: primariaAClaro, css: '', modo: 'light' },
    { nome: 'Tema A escuro', url: primariaAEscuro, css: '', modo: 'dark' },
    { nome: 'Tema B claro', url: primariaBClaro, css: temaB, modo: 'light' },
    { nome: 'Tema B escuro', url: primariaBEscuro, css: temaB, modo: 'dark' },
  ] as const;
  for (const { nome, url, css, modo } of casos) {
    it(`${nome}: altura e preenchimento de sm, md e lg em cada estado`, async () => {
      preparar(css, modo);
      const img = await carregar(url);
      const fundo = img.px(img.largura - 40, 140);
      const esperado: Record<Estado, Rgb> = {
        default: token('--tg-color-action-primary'),
        hover: token('--tg-color-action-primary-hover'),
        pressed: token('--tg-color-action-primary-pressed'),
        focus: token('--tg-color-action-primary'),
        disabled: token('--tg-color-action-disabled-background'),
      };
      // Layout do v0.3 (Figma, 2x): as três linhas da cor primária começam nestes y; as colunas saem do preenchimento de cada botão.
      const topos = [446, 582, 718];
      for (const [i, topo] of topos.entries()) {
        const y = topo + 10;
        const colunas: number[] = [];
        for (let x = 0; x < img.largura; ) {
          if (soma(img.px(x, y), fundo) <= 30) {
            x++;
            continue;
          }
          const inicio = x;
          const base = img.px(Math.min(inicio + 3, img.largura - 1), y);
          while (x < img.largura && soma(img.px(x, y), fundo) > 30 && distancia(img.px(x, y), base) <= 12) x++;
          if (x - inicio >= 60) colunas.push(inicio);
          else if (x === inicio) x++;
        }
        expect(colunas.length, `${nome} ${['sm', 'md', 'lg'][i]}: botões encontrados na linha`).toBe(5);
        for (const [j, esquerda] of colunas.entries()) {
          const rotulo = `${nome} ${['sm', 'md', 'lg'][i]} ${ESTADOS[j]}`;
          const cor = img.px(esquerda + 10, topo + 20);
          expect(distancia(cor, esperado[ESTADOS[j]!]), `${rotulo}: preenchimento ${cor} contra o token ${esperado[ESTADOS[j]!]}`).toBeLessThanOrEqual(TOLERANCIA);
        }
        const [primeira] = faixas(img, colunas[0]! + 20, fundo, topo - 12).filter(([a]) => a >= topo - 12);
        expect(primeira![1] - primeira![0] + 1, `${nome} ${['sm', 'md', 'lg'][i]}: altura do botão`).toBe(ALTURAS[i]! * ESCALA);
      }
    });
  }
});

describe.skipIf(!ehChromium)('CT-23.10 cores secundária e terciária contra as grades da HIST-36 (PD)', () => {
  const temas = [
    { nome: 'Tema A', prefixo: 'grade', css: '' },
    { nome: 'Tema B', prefixo: 'grade-tema-b', css: temaB },
  ] as const;
  const cores = [
    { id: 'secondary', arquivo: 'secundaria' },
    { id: 'tertiary', arquivo: 'terciaria' },
  ] as const;
  const modos = [
    { id: 'light', arquivo: 'claro' },
    { id: 'dark', arquivo: 'escuro' },
  ] as const;
  for (const tema of temas) {
    for (const cor of cores) {
      for (const modo of modos) {
        it(`${tema.nome}, ${cor.id}, ${modo.arquivo}: altura e fundo de filled, outlined e text, por tamanho e estado`, async () => {
          preparar(tema.css, modo.id);
          const img = await carregar(grade(`${tema.prefixo}-${cor.arquivo}-${modo.arquivo}`));
          const fundo = img.px(8, 8);
          const a = `--tg-color-action-${cor.id}`;
          const sobreSuperficie = token('--tg-color-surface');
          const desabilitado = token('--tg-color-action-disabled-background');
          const preenchido: Record<Estado, Rgb> = { default: token(a), hover: token(`${a}-hover`), pressed: token(`${a}-pressed`), focus: token(a), disabled: desabilitado };
          const contorno: Record<Estado, Rgb> = { default: sobreSuperficie, hover: token(`${a}-background-hover`), pressed: token(`${a}-background-pressed`), focus: sobreSuperficie, disabled: desabilitado };
          const texto: Record<Estado, Rgb> = { ...contorno, disabled: sobreSuperficie };
          const blocos: Array<[string, Record<Estado, Rgb>]> = [['filled', preenchido], ['outlined', contorno], ['text', texto]];
          // Colunas fixas da grade (gerar-grades-do-button.mjs): 32 px de margem, 48 px de rótulo, cinco colunas de 161,6 px, 2x.
          const esquerdas = ESTADOS.map((_, j) => Math.round((32 + 48 + 6 + j * 161.6) * ESCALA));
          // A coluna do hover tem preenchimento em todos os blocos: dela saem as nove linhas (3 tamanhos x 3 tipos).
          const linhas = faixas(img, esquerdas[1]! + 20, fundo);
          expect(linhas.length, 'linhas de botões encontradas').toBe(9);
          for (const [b, [tipo, esperado]] of blocos.entries()) {
            for (const [i, altura] of ALTURAS.entries()) {
              const [topo, fim] = linhas[b * 3 + i]!;
              expect(fim - topo + 1, `${tipo} ${['sm', 'md', 'lg'][i]}: altura do botão`).toBe(altura * ESCALA);
              for (const [j, estado] of ESTADOS.entries()) {
                const obtida = img.px(esquerdas[j]! + 10, Math.round((topo + fim) / 2));
                expect(distancia(obtida, esperado[estado]), `${tipo} ${['sm', 'md', 'lg'][i]} ${estado}: fundo ${obtida} contra o token ${esperado[estado]}`).toBeLessThanOrEqual(TOLERANCIA);
              }
            }
          }
        });
      }
    }
  }
});
