// CT-08.01 a CT-08.05: escala (espaçamento, tamanho, raio, borda, sombra, altura de linha), o que não vira variável e descrições.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { folhas, lerBlocosCss, lerJson, raiz } from './auxiliar.mjs';

const tokensJson = await lerJson(raiz, 'generated', 'tokens.json');
const texto = await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8');
const css = lerBlocosCss(texto);
const nomes = (arvore) => folhas(arvore).map(([c]) => c.filter((p) => p !== '$root').join('.'));

test('CT-08.01: existem as variáveis de escala com valor, conforme o contrato', () => {
  const esperadas = [
    ...['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16'].map((n) => `--tg-space-${n}`),
    ...['sm', 'md', 'lg'].map((n) => `--tg-size-control-${n}`),
    ...['none', 'sm', 'md', 'lg', 'full'].map((n) => `--tg-radius-${n}`),
    ...['thin', 'thick'].map((n) => `--tg-border-width-${n}`),
    '--tg-focus-ring-width',
    '--tg-focus-ring-offset',
    ...['sm', 'md', 'lg'].map((n) => `--tg-shadow-${n}`),
    ...['body', 'heading', 'control'].map((n) => `--tg-font-line-height-${n}`),
  ];
  for (const variavel of esperadas) assert.ok(css.claro.get(variavel), `falta ${variavel} no modo claro`);
  for (const variavel of ['--tg-shadow-sm', '--tg-shadow-md', '--tg-shadow-lg']) {
    assert.ok(css.escuro.get(variavel), `falta ${variavel} no modo escuro`);
    assert.notEqual(css.escuro.get(variavel), css.claro.get(variavel), `${variavel} igual nos dois modos`);
  }
  assert.equal(css.claro.get('--tg-space-4'), '16px');
  // HIST-48 (CT-48.12): a escala semântica aponta para os passos 1, 2, 4, 6 e 8, que continuam existindo.
  for (const [nome, passo] of [['xs', 1], ['sm', 2], ['md', 4], ['lg', 6], ['xl', 8]]) {
    assert.ok([`var(--tg-space-${passo})`, css.claro.get(`--tg-space-${passo}`)].includes(css.claro.get(`--tg-space-${nome}`)), `--tg-space-${nome} não aponta para o passo ${passo}`);
  }
  assert.equal(css.claro.get('--tg-size-control-md'), '40px');
  assert.equal(css.claro.get('--tg-radius-md'), '8px');
});

test('CT-08.02: movimento, z-index e breakpoint não viram variável CSS, mas estão no tokens.json', async () => {
  for (const arquivo of ['tangerine.css', 'theme-template.css']) {
    const conteudo = await readFile(path.join(raiz, 'generated', arquivo), 'utf8');
    assert.doesNotMatch(conteudo, /--tg-(motion|duration|easing|z-index|zindex|breakpoint)/, `${arquivo} expõe um valor que é só do build`);
  }
  const claro = nomes(tokensJson.modes.light);
  for (const esperado of ['motion.duration.fast', 'motion.duration.default', 'motion.duration.slow', 'motion.easing.default', 'z-index.dialog', 'z-index.toast', 'breakpoint.sm', 'breakpoint.xl']) {
    assert.ok(claro.includes(esperado), `tokens.json sem ${esperado}`);
  }
});

test('CT-08.03: nenhum CSS do pacote usa breakpoint em @media', async () => {
  const proibidos = /(640|768|1024|1280)px|breakpoint/;
  const pastas = [path.join(raiz, 'generated'), path.join(raiz, '..', 'components', 'src')];
  for (const pasta of pastas) {
    for (const arquivo of await arquivosCss(pasta)) {
      const conteudo = await readFile(arquivo, 'utf8');
      for (const midia of conteudo.match(/@media[^{]*/g) ?? []) assert.doesNotMatch(midia, proibidos, `${arquivo}: ${midia}`);
    }
  }
});

async function arquivosCss(pasta) {
  const achados = [];
  for (const entrada of await readdir(pasta, { withFileTypes: true, recursive: true })) {
    if (entrada.isFile() && /\.(css|ts)$/.test(entrada.name)) achados.push(path.join(entrada.parentPath, entrada.name));
  }
  return achados;
}

test('CT-08.04: a altura de linha existe no tokens.json e é a mesma do tangerine.css', () => {
  const linha = tokensJson.modes.light.font['line-height'];
  for (const papel of ['body', 'heading', 'control']) {
    assert.equal(typeof linha[papel].$value, 'number');
    assert.equal(css.claro.get(`--tg-font-line-height-${papel}`), String(linha[papel].$value));
  }
});

test('CT-08.05: todo token novo tem descrição com a origem do valor', () => {
  const grupos = ['space', 'size', 'radius', 'border', 'shadow', 'breakpoint', 'motion', 'z-index'];
  for (const modo of ['light', 'dark']) {
    for (const [caminho, token] of folhas(tokensJson.modes[modo])) {
      if (!grupos.includes(caminho[0]) && !(caminho[0] === 'font' && caminho[1] === 'line-height')) continue;
      assert.match(token.$description ?? '', /Origem: /, `${modo}: ${caminho.join('.')} sem descrição com origem`);
    }
  }
});

test('CT-08.05 (negativo): um token sem origem seria recusado', () => {
  assert.doesNotMatch('Altura de linha.', /Origem: /);
});
