// Calcula a versão a publicar (X3, opção A: a versão sai das tags Git, nada é commitado).
// Uso: node tools/calcular-versao.mjs rc|final
// - Pede ao Nx Release (regra de commits convencionais do nx.json) a próxima versão estável
//   a partir da última tag estável `vX.Y.Z`.
// - final: a versão é a própria próxima estável.
// - rc: `x.y.z-rc.n`, onde n continua a contagem das tags `vx.y.z-rc.*` já existentes.
// Saída (stdout, uma linha por chave): `versao=<x.y.z[-rc.n]>`, `ultima_estavel=<tag>` e
// `sem_mudancas=true|false`. Quando não há mudança publicável (só docs, chore, ci...), `versao`
// vem vazio e o fluxo não publica nada.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { releaseVersion } from 'nx/release';

const modo = process.argv[2];
if (modo !== 'rc' && modo !== 'final') {
  console.error("Uso: node tools/calcular-versao.mjs rc|final");
  process.exit(2);
}

// Lê as tags direto de `.git` (refs soltas e `packed-refs`), sem executar o programa `git` pelo PATH.
function listarTags() {
  const tags = new Set();
  const raiz = join(process.cwd(), '.git');
  const empacotadas = join(raiz, 'packed-refs');
  if (existsSync(empacotadas)) {
    for (const linha of readFileSync(empacotadas, 'utf8').split('\n')) {
      const m = /^[0-9a-f]+ refs\/tags\/(\S+)$/.exec(linha);
      if (m) tags.add(m[1]);
    }
  }
  const percorrer = (dir, prefixo) => {
    if (!existsSync(dir)) return;
    for (const entrada of readdirSync(dir, { withFileTypes: true })) {
      if (entrada.isDirectory()) percorrer(join(dir, entrada.name), `${prefixo}${entrada.name}/`);
      else tags.add(`${prefixo}${entrada.name}`);
    }
  };
  percorrer(join(raiz, 'refs', 'tags'), '');
  return [...tags];
}

const comparar = (a, b) => {
  const [x, y] = [a, b].map((tag) => tag.slice(1).split('.').map(Number));
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};

const tags = listarTags();

// Última tag estável (sem sufixo de pré-lançamento).
const ultimaEstavel = tags.filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag)).sort(comparar)[0] ?? '';

// O Nx escreve o relatório no stdout; o resultado desta ferramenta vai só em linhas `chave=valor`
// no fim, e o relatório do Nx é redirecionado para stderr.
const escrever = process.stdout.write.bind(process.stdout);
process.stdout.write = (...args) => process.stderr.write(...args);
const { workspaceVersion } = await releaseVersion({ dryRun: true, verbose: false });
process.stdout.write = escrever;

let versao = '';
if (workspaceVersion) {
  if (modo === 'final') {
    versao = workspaceVersion;
  } else {
    const prefixo = `v${workspaceVersion}-rc.`;
    const usadas = tags
      .filter((tag) => tag.startsWith(prefixo))
      .map((tag) => Number(tag.slice(prefixo.length)))
      .filter((n) => Number.isInteger(n));
    versao = `${workspaceVersion}-rc.${usadas.length ? Math.max(...usadas) + 1 : 1}`;
  }
}

console.log(`versao=${versao}`);
console.log(`ultima_estavel=${ultimaEstavel}`);
console.log(`sem_mudancas=${versao === '' ? 'true' : 'false'}`);
