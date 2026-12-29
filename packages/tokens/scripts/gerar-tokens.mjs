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
// Grupos que existem só em tokens.json: não viram variável CSS (arquitetura/06). Movimento e z-index são resolvidos no build dos componentes.
const SEM_VARIAVEL_CSS = new Set(['breakpoint', 'motion', 'z-index']);

// A estrutura de modos é a de arquitetura/07: claro em :root, escuro explícito e escuro automático.
const SELETOR_CLARO = ':root,\n[data-tg-mode="light"]';
const SELETOR_ESCURO = '[data-tg-mode="dark"]';
const SELETOR_AUTO = ':root:where(:not([data-tg-mode="light"]))';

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
  transforms: ['tangerine/name', 'color/css', 'tangerine/dimension', 'tangerine/font-family', 'shadow/css/shorthand'],
});

async function exportar(arquivos) {
  const sd = new StyleDictionary({
    log: { verbosity: 'silent', warnings: 'error' },
    include: [path.join(origem, 'primitives.tokens.json')],
    source: arquivos.map((a) => path.join(origem, a)),
    // `bruto` resolve as referências sem transformar o valor: é o que o tokens.json guarda (valores DTCG, não CSS).
    platforms: { css: { transformGroup: 'tangerine/css' }, bruto: { transforms: [] } },
  });
  const todos = Object.values(flatten(await sd.getPlatformTokens('css')));
  const brutos = new Map(Object.values(flatten(await sd.getPlatformTokens('bruto'))).map((t) => [t.path.join('.'), t.$value]));
  for (const token of todos) token.valorBruto = brutos.get(token.path.join('.'));
  return { lista: todos.filter((t) => t.isSource), primitivos: todos.filter((t) => !t.isSource) };
}

function flatten(no, saida = {}) {
  for (const valor of Object.values(no)) {
    if (valor && typeof valor === 'object' && ('$value' in valor || 'value' in valor)) saida[valor.path.join('.')] = valor;
    else if (valor && typeof valor === 'object') flatten(valor, saida);
  }
  return saida;
}

const AVISO_CONTRASTE = [
  '  /* Atenção: ao trocar uma cor, confira o contraste. Texto sobre fundo precisa de 4,5:1 e foco, bordas e',
  '     componentes de interface, de 3:1, nos dois modos. O tema padrão é testado; o seu não é, até você testar. */',
];

function bloco(seletor, tokens, comentar, esquema) {
  // `color-scheme` acompanha o modo (CA2); o modelo de tema não o repete: é decisão do tema padrão.
  const linhas = (esquema && !comentar ? [`  color-scheme: ${esquema};`] : []).concat(tokens.map((t) => (comentar ? `  /* ${t.name}: ${t.$value}; */` : `  ${t.name}: ${t.$value};`)));
  // No modelo, o aviso de contraste vem junto das cores (A11y, CA2 da HIST-10).
  if (comentar) {
    const primeira = tokens.findIndex((t) => t.name.startsWith('--tg-color-'));
    if (primeira >= 0) linhas.splice(primeira, 0, ...AVISO_CONTRASTE);
  }
  return `${seletor} {\n${linhas.join('\n')}\n}`;
}

function bloco_media(tokens, comentar) {
  const interno = bloco(SELETOR_AUTO, tokens, comentar, 'dark').replace(/^/gm, '  ');
  return `@media (prefers-color-scheme: dark) {\n${interno}\n}`;
}

function cabecalho(titulo) {
  return `/**\n * ${titulo}\n * Arquivo gerado por scripts/gerar-tokens.mjs a partir de src/tokens. Não edite à mão.\n */\n`;
}

// Tokens de componente (contrato da E04): poucos, só de forma; os do Button apontam para semânticos. Aparecem só no modelo, comentados.
const COMPONENTES = [
  ['--tg-button-radius', 'var(--tg-radius-md)'],
  ['--tg-button-font-weight', 'var(--tg-font-weight-medium)'],
  ['--tg-icon-size-sm', '1rem'],
  ['--tg-icon-size-md', '1.5rem'],
  ['--tg-icon-size-lg', '2rem'],
];
function blocoComponentes() {
  const linhas = COMPONENTES.map(([nome, valor]) => `  /* ${nome}: ${valor}; */`);
  return `/* Tokens de componente (opcionais): mudam só o componente, sem mexer na escala. */\n:root {\n${linhas.join('\n')}\n}`;
}

const comVariavel = (lista) => lista.filter((t) => !SEM_VARIAVEL_CSS.has(t.path[0]));
// O que o tema escuro redefine: tudo o que vem do arquivo do tema escuro (cores e sombras).
const doTemaEscuro = (lista) => lista.filter((t) => t.filePath.endsWith('theme-dark.tokens.json'));

export async function gerarTokens(saida = path.join(raiz, 'generated')) {
  const claro = await exportar(['theme-light.tokens.json', 'scale.tokens.json', 'typography.tokens.json']);
  const escuro = await exportar(['theme-dark.tokens.json', 'scale.tokens.json', 'typography.tokens.json']);
  const escuras = doTemaEscuro(escuro.lista);

  const css = [
    cabecalho('Tema padrão do Tangerine: variáveis semânticas (--tg-*) em claro e escuro.'),
    bloco(SELETOR_CLARO, comVariavel(claro.lista), false, 'light'),
    bloco(SELETOR_ESCURO, escuras, false, 'dark'),
    bloco_media(escuras, false),
    '',
  ].join('\n');

  const modelo = [
    cabecalho(
      'Modelo de tema do produto: lista oficial do que pode ser sobrescrito. Descomente a variável e troque o valor.',
    ),
    bloco(SELETOR_CLARO, comVariavel(claro.lista), true),
    blocoComponentes(),
    bloco(SELETOR_ESCURO, escuras, true),
    bloco_media(escuras, true),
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
    no[ultimo] = { $type: token.$type, $value: token.valorBruto, ...(token.$description ? { $description: token.$description } : {}) };
  }
  return raizArvore;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await gerarTokens(process.argv[2] ? path.resolve(process.argv[2]) : undefined);
}
