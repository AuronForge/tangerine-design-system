// Calcula a versão a publicar (X3, opção A: a versão sai das tags Git, nada é commitado).
// Uso: node tools/calcular-versao.mjs rc|final
// - Pede ao Nx Release (regra de commits convencionais do nx.json) a próxima versão estável
//   a partir da última tag estável `vX.Y.Z`.
// - final: a versão é a própria próxima estável.
// - rc: `x.y.z-rc.n`, onde n continua a contagem das tags `vx.y.z-rc.*` já existentes.
// Saída (stdout, uma linha por chave): `versao=<x.y.z[-rc.n]>`, `ultima_estavel=<tag>` e
// `sem_mudancas=true|false`. Quando não há mudança publicável (só docs, chore, ci...), `versao`
// vem vazio e o fluxo não publica nada.
import { execFileSync } from 'node:child_process';
import { releaseVersion } from 'nx/release';

const modo = process.argv[2];
if (modo !== 'rc' && modo !== 'final') {
  console.error("Uso: node tools/calcular-versao.mjs rc|final");
  process.exit(2);
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

// Última tag estável (sem sufixo de pré-lançamento).
const estaveis = git('tag', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=-v:refname')
  .split('\n')
  .filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag));
const ultimaEstavel = estaveis[0] ?? '';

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
    const usadas = git('tag', '--list', `v${workspaceVersion}-rc.*`)
      .split('\n')
      .map((tag) => Number(tag.split('-rc.')[1]))
      .filter((n) => Number.isInteger(n));
    versao = `${workspaceVersion}-rc.${usadas.length ? Math.max(...usadas) + 1 : 1}`;
  }
}

console.log(`versao=${versao}`);
console.log(`ultima_estavel=${ultimaEstavel}`);
console.log(`sem_mudancas=${versao === '' ? 'true' : 'false'}`);
