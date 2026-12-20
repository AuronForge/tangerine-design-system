// Gera tangerine.css, theme-template.css e tokens.json a partir do DTCG 2025.10 em src/tokens (HIST-07).
// Uso: node scripts/gerar-tokens.mjs [pasta-de-saida]   (padrão: generated/)
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = path.join(raiz, 'src', 'tokens');
const PREFIXO = 'tg';
const VERSAO_DTCG = '2025.10';

// A estrutura de modos é a de arquitetura/07: claro em :root, escuro explícito e escuro automático.
const SELETOR_CLARO = ':root,\n[data-tg-mode="light"]';
const SELETOR_ESCURO = '[data-tg-mode="dark"]';
const SELETOR_AUTO = ':root:not([data-tg-mode="light"])';

StyleDictionary.registerTransform({
  name: 'tangerine/name',
  type: 'name',
  // `$root` não entra no nome: `color.action.primary.$root` vira `--tg-color-action-primary`.
  transform: (token) => `--${[PREFIXO, ...token.path.filter((parte) => parte !== '$root')].join('-')}`,
});
StyleDictionary.registerTransform({
  name: 'tangerine/dimension',
  type: 'value',
  filter: (token) => (token.$type ?? token.type) === 'dimension',
  transform: (token) => `${token.$value.value}${token.$value.unit}`,
});
StyleDictionary.registerTransform({
  name: 'tangerine/font-family',
  type: 'value',
  filter: (token) => (token.$type ?? token.type) === 'fontFamily',
  transform: (token) =>
    [token.$value]
      .flat()
      .map((nome) => (/[\s]/.test(nome) ? `"${nome}"` : nome))
      .join(', '),
});
StyleDictionary.registerTransformGroup({
  name: 'tangerine/css',
  transforms: ['tangerine/name', 'color/css', 'tangerine/dimension', 'tangerine/font-family'],
});

async function exportar(arquivos) {
  const sd = new StyleDictionary({
    log: { verbosity: 'silent', warnings: 'error' },
    include: [path.join(origem, 'primitives.tokens.json')],
    source: arquivos.map((a) => path.join(origem, a)),
    platforms: { css: { transformGroup: 'tangerine/css' } },
  });
  const tokens = await sd.getPlatformTokens('css');
  const todos = Object.values(flatten(tokens));
  return { lista: todos.filter((t) => t.isSource), primitivos: todos.filter((t) => !t.isSource) };
}

function flatten(no, saida = {}) {
  for (const valor of Object.values(no)) {
    if (valor && typeof valor === 'object' && ('$value' in valor || 'value' in valor)) saida[valor.path.join('.')] = valor;
    else if (valor && typeof valor === 'object') flatten(valor, saida);
  }
  return saida;
}

function bloco(seletor, tokens, comentar) {
  const linhas = tokens.map((t) => (comentar ? `  /* ${t.name}: ${t.$value}; */` : `  ${t.name}: ${t.$value};`));
  return `${seletor} {\n${linhas.join('\n')}\n}`;
}

function bloco_media(tokens, comentar) {
  const interno = bloco(SELETOR_AUTO, tokens, comentar).replace(/^/gm, '  ');
  return `@media (prefers-color-scheme: dark) {\n${interno}\n}`;
}

function cabecalho(titulo) {
  return `/**\n * ${titulo}\n * Arquivo gerado por scripts/gerar-tokens.mjs a partir de src/tokens. Não edite à mão.\n */\n`;
}

function somenteCor(lista) {
  return lista.filter((t) => t.path[0] === 'color');
}

export async function gerarTokens(saida = path.join(raiz, 'generated')) {
  const claro = await exportar(['theme-light.tokens.json', 'typography.tokens.json']);
  const escuro = await exportar(['theme-dark.tokens.json', 'typography.tokens.json']);
  const coresEscuras = somenteCor(escuro.lista);

  const css = [
    cabecalho('Tema padrão do Tangerine: variáveis semânticas (--tg-*) em claro e escuro.'),
    bloco(SELETOR_CLARO, claro.lista, false),
    bloco(SELETOR_ESCURO, coresEscuras, false),
    bloco_media(coresEscuras, false),
    '',
  ].join('\n');

  const modelo = [
    cabecalho(
      'Modelo de tema do produto: lista oficial do que pode ser sobrescrito. Descomente a variável e troque o valor.',
    ),
    bloco(SELETOR_CLARO, claro.lista, true),
    bloco(SELETOR_ESCURO, coresEscuras, true),
    bloco_media(coresEscuras, true),
    '',
  ].join('\n');

  const json = {
    $description: 'Tokens do Tangerine resolvidos (formato experimental em 0.x: pode mudar sem aviso até a 1.0).',
    dtcgVersion: VERSAO_DTCG,
    primitives: arvore(claro.primitivos),
    modes: {
      light: arvore(claro.lista),
      dark: arvore(escuro.lista),
    },
  };

  await mkdir(saida, { recursive: true });
  const arquivos = {
    'tangerine.css': css,
    'theme-template.css': modelo,
    'tokens.json': `${JSON.stringify(json, null, 2)}\n`,
  };
  // Escrita atômica (arquivo temporário e rename), para um teste que leia generated/ nunca ver um arquivo pela metade.
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    const destino = path.join(saida, nome);
    await writeFile(`${destino}.tmp`, conteudo);
    await rename(`${destino}.tmp`, destino);
  }
  return arquivos;
}

function arvore(lista) {
  const raizArvore = {};
  for (const token of lista) {
    let no = raizArvore;
    for (const parte of token.path.slice(0, -1)) no = no[parte] ??= {};
    const ultimo = token.path.at(-1);
    no[ultimo] = { $type: token.$type, $value: token.$value, ...(token.$description ? { $description: token.$description } : {}) };
  }
  return raizArvore;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await gerarTokens(process.argv[2] ? path.resolve(process.argv[2]) : undefined);
}
