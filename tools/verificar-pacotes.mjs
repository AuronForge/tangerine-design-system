// Verifica o que o npm vai publicar em cada pacote (HIST-04): licença idêntica à da raiz,
// campos do package.json apontando para dist, conteúdo do tarball, publint e attw.
// Uso: npm run verificar:pacotes (depois do build).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';

const raizRepo = resolve('.');
// Executa sempre com o mesmo Node, por caminho absoluto, sem depender do PATH.
const npmCli = process.env.npm_execpath ?? join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js');
const publint = join(resolve('.'), 'node_modules', 'publint', 'src', 'cli.js');
const attw = join(resolve('.'), 'node_modules', '@arethetypeswrong', 'cli', 'dist', 'index.js');

const hash = (arquivo) => createHash('sha256').update(readFileSync(arquivo)).digest('hex');
const licencaRaiz = hash('LICENSE.md');
// Tarball dos ícones (HIST-28): medido em 627 KB com o Font Awesome 6.7.2, mais 15%. A contagem exata pega um barrel ou arquivo a mais
// (2 x 2.060 módulos, index.js, index.d.ts, package.json, README, LICENSE e avisos). Só muda por história.
const LIMITES = { '@auronforge/tangerine-icons': { bytes: 720_000, arquivos: 4126 } };
const erros = [];
const falha = (pacote, msg) => erros.push(`${pacote}: ${msg}`);

for (const pasta of readdirSync('packages')) {
  const dir = join('packages', pasta);
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const nome = pkg.name;

  if (pkg.license !== 'SEE LICENSE IN LICENSE.md') falha(nome, `campo license inesperado: ${pkg.license}`);
  if (hash(join(dir, 'LICENSE.md')) !== licencaRaiz) falha(nome, 'LICENSE.md diferente da raiz');
  for (const campo of ['main', 'types']) {
    if (!String(pkg[campo]).startsWith('./dist/')) falha(nome, `${campo} não aponta para dist: ${pkg[campo]}`);
  }
  const raiz = pkg.exports?.['.'];
  if (!raiz || !String(raiz.default).startsWith('./dist/') || !String(raiz.types).startsWith('./dist/')) {
    falha(nome, 'exports "." não aponta para dist');
  }
  if (pkg.publishConfig?.access !== 'public') falha(nome, 'publishConfig.access deve ser public');

  const saida = execFileSync(process.execPath, [npmCli, 'pack', '--dry-run', '--json'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const [tarball] = JSON.parse(saida);
  const arquivos = tarball.files.map((f) => f.path);
  const limite = LIMITES[nome];
  if (limite) {
    if (tarball.size > limite.bytes) falha(nome, `tarball com ${tarball.size} bytes, acima do limite de ${limite.bytes}`);
    if (arquivos.length !== limite.arquivos) falha(nome, `tarball com ${arquivos.length} arquivos, esperados ${limite.arquivos}`);
  }
  for (const obrigatorio of ['LICENSE.md', 'THIRD-PARTY-NOTICES.md', 'README.md', 'dist/index.js', 'dist/index.d.ts']) {
    if (!arquivos.includes(obrigatorio)) falha(nome, `tarball sem ${obrigatorio}`);
  }
  for (const [subcaminho, destino] of Object.entries(pkg.exports ?? {})) {
    const alvos = typeof destino === 'string' ? [destino] : Object.values(destino);
    for (const alvo of alvos) {
      const arquivo = String(alvo).replace(/^\.\//, '');
      const [inicio, fim] = arquivo.split('*');
      const existe = fim === undefined ? arquivos.includes(arquivo) : arquivos.some((f) => f.startsWith(inicio) && f.endsWith(fim));
      if (!existe) falha(nome, `exports "${subcaminho}" aponta para ${alvo}, que não está no tarball`);
    }
  }
  // DA-37: o dist dos componentes não pode importar tangerine-tokens (valores de movimento e z-index entram embutidos no build).
  if (nome === '@auronforge/tangerine-components') {
    for (const arquivo of arquivos.filter((f) => /^dist\/.*\.(m?js|d\.ts)$/.test(f))) {
      if (/tangerine-tokens/.test(readFileSync(join(dir, arquivo), 'utf8'))) falha(nome, `${arquivo} importa tangerine-tokens`);
    }
  }
  const indevidos = arquivos.filter((f) => f.startsWith('src/') || f.endsWith('.map') || f.includes('tsbuildinfo'));
  if (indevidos.length) falha(nome, `tarball com arquivos indevidos: ${indevidos.join(', ')}`);

  // O attw só entende JavaScript e tipos: subcaminhos de CSS e JSON (ex.: tangerine.css) ficam de fora dele.
  const naoJs = Object.entries(pkg.exports ?? {})
    .filter(([, destino]) => typeof destino === 'string' && !/\.(m?js|d\.ts)$/.test(destino))
    .map(([subcaminho]) => subcaminho);
  const excluir = naoJs.length ? ['--exclude-entrypoints', ...naoJs] : [];
  for (const [ferramenta, ...args] of [['publint', publint], ['attw', attw, '--pack', '.', '--profile', 'esm-only', ...excluir]]) {
    try {
      execFileSync(process.execPath, args, { cwd: join(raizRepo, dir), stdio: 'pipe' });
    } catch (e) {
      falha(nome, `${ferramenta} falhou:\n${e.stdout?.toString() ?? ''}${e.stderr?.toString() ?? ''}`);
    }
  }
}

if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log('Pacotes conferidos: licença, campos, tarball, publint e attw.');
