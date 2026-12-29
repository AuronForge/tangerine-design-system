// Gera os módulos de ícone do @auronforge/tangerine-icons a partir do Font Awesome Free (HIST-28, DA-42b).
// Uso: node scripts/gerar-icones.mjs [pasta de saída]   (alvo Nx `gerar` do tangerine-icons)
// Um módulo ESM por ícone, só com dados, sem imports: dist/fa/solid, dist/fa/regular e dist/brands (marcas, entrada separada).
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pacote = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requerer = createRequire(path.join(pacote, 'package.json'));

/** `total` é a contagem esperada: a atualização do Font Awesome é feita só por história, que muda estes números. */
export const ESTILOS = [
  { estilo: 'solid', pasta: 'fa/solid', prefixoDoNome: '', prefixoDoExport: 'fa', total: 1402 },
  { estilo: 'regular', pasta: 'fa/regular', prefixoDoNome: 'regular-', prefixoDoExport: 'far', total: 163 },
  { estilo: 'brands', pasta: 'brands', prefixoDoNome: 'brands-', prefixoDoExport: 'fab', total: 495 },
];

/** Prefixos que nenhum ícone sólido pode usar: identificam os outros estilos e os ícones próprios do Tangerine. */
const RESERVADOS = ['regular-', 'brands-', 'tg-'];
const NOME_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const pascal = (nome) => nome.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');

/** Comentário que os minificadores preservam (`/*!`): atribuição exigida pela CC BY 4.0. */
export const atribuicao = (versao) =>
  `/*! Font Awesome Free ${versao} by @fontawesome - https://fontawesome.com | License: https://fontawesome.com/license/free (Icons: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/) | Copyright Fonticons, Inc. | Converted from SVG to a JavaScript module by AuronForge */`;

/** Lê os três pacotes do Font Awesome, que precisam estar na mesma versão. Aliases não viram ícone. */
export function lerFontAwesome() {
  const versoes = new Set();
  const icones = [];
  for (const { estilo, pasta, prefixoDoNome, prefixoDoExport } of ESTILOS) {
    const origem = `@fortawesome/free-${estilo}-svg-icons`;
    versoes.add(requerer(`${origem}/package.json`).version);
    const porNome = new Map();
    for (const definicao of Object.values(requerer(origem))) {
      if (definicao?.iconName && definicao.icon) porNome.set(definicao.iconName, definicao.icon);
    }
    for (const [arquivo, [largura, altura, aliases, , desenho]] of porNome) {
      icones.push({
        estilo,
        pasta,
        arquivo,
        nome: `${prefixoDoNome}${arquivo}`,
        exportacao: `${prefixoDoExport}${pascal(arquivo)}`,
        aliases: aliases.filter((a) => typeof a === 'string'),
        viewBox: `0 0 ${largura} ${altura}`,
        paths: [desenho].flat(),
      });
    }
  }
  if (versoes.size !== 1) throw new Error(`Os pacotes do Font Awesome estão em versões diferentes: ${[...versoes].join(', ')}.`);
  return { versao: [...versoes][0], icones };
}

/** Falha se a atualização do Font Awesome criar colisão de nome ou mudar a contagem sem passar por história. */
export function conferir(icones, estilos = ESTILOS) {
  const erros = [];
  const nomes = new Set();
  for (const { estilo, nome, arquivo } of icones) {
    if (!NOME_VALIDO.test(nome)) erros.push(`nome inválido: ${nome}`);
    if (nomes.has(nome)) erros.push(`nome repetido: ${nome}`);
    if (estilo === 'solid' && RESERVADOS.some((r) => arquivo.startsWith(r))) erros.push(`o sólido "${arquivo}" usa um prefixo reservado`);
    nomes.add(nome);
  }
  for (const { estilo, total } of estilos) {
    const lidos = icones.filter((i) => i.estilo === estilo).length;
    if (lidos !== total) erros.push(`${estilo}: ${lidos} ícones, esperados ${total}`);
  }
  if (erros.length) throw new Error(`Ícones do Font Awesome fora do contrato (DA-42b):\n  ${erros.join('\n  ')}`);
}

export function modulosDo(icone, versao) {
  const { exportacao, nome, viewBox, paths, pasta } = icone;
  const raiz = path.posix.relative(pasta, 'index.js');
  return {
    js: `${atribuicao(versao)}\nexport const ${exportacao} = ${JSON.stringify({ name: nome, viewBox, paths })};\n`,
    dts: `import type { TangerineIcon } from '${raiz}';\nexport declare const ${exportacao}: TangerineIcon;\n`,
  };
}

/** Índice leve para busca (sem os desenhos), usado pela página de Ícones da documentação. Fica fora do `dist`: não é publicado. */
export const indiceDeBusca = (icones) =>
  icones.map(({ estilo, nome, pasta, arquivo, exportacao, aliases }) => ({ estilo, nome, modulo: `${pasta}/${arquivo}.js`, exportacao, aliases }));

export async function gerarIndice(saida = path.join(pacote, 'indice')) {
  await mkdir(saida, { recursive: true });
  await writeFile(path.join(saida, 'icones.json'), JSON.stringify(indiceDeBusca(lerFontAwesome().icones)));
}

export async function gerarIcones(saida = path.join(pacote, 'dist')) {
  const { versao, icones } = lerFontAwesome();
  conferir(icones);
  for (const { pasta } of ESTILOS) {
    await rm(path.join(saida, pasta), { recursive: true, force: true });
    await mkdir(path.join(saida, pasta), { recursive: true });
  }
  await Promise.all(
    icones.flatMap((icone) => {
      const base = path.join(saida, icone.pasta, icone.arquivo);
      const { js, dts } = modulosDo(icone, versao);
      return [writeFile(`${base}.js`, js), writeFile(`${base}.d.ts`, dts)];
    }),
  );
  return icones.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await gerarIndice();
  console.log(`Gerados ${await gerarIcones(process.argv[2] && path.resolve(process.argv[2]))} ícones.`);
}
