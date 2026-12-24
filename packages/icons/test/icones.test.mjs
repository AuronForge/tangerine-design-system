// HIST-28: conjunto, formato, atribuição e entradas do pacote de ícones. A contagem e os nomes vêm do Font Awesome instalado.
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { ESTILOS, atribuicao, conferir, indiceDeBusca, lerFontAwesome } from '../scripts/gerar-icones.mjs';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(pasta, 'dist');
const pacote = JSON.parse(await readFile(path.join(pasta, 'package.json'), 'utf8'));
const { versao, icones } = lerFontAwesome();

const modulos = await Promise.all(
  icones.map(async (icone) => {
    const base = path.join(dist, icone.pasta, icone.arquivo);
    const [js, dts, exportado] = await Promise.all([readFile(`${base}.js`, 'utf8'), readFile(`${base}.d.ts`, 'utf8'), import(pathToFileURL(`${base}.js`).href)]);
    return { icone, js, dts, exportado };
  }),
);

test('CT-28.01: há um módulo por ícone gratuito de cada estilo, e nenhum a mais', async () => {
  for (const { estilo, pasta: destino } of ESTILOS) {
    const esperados = icones.filter((i) => i.estilo === estilo).flatMap((i) => [`${i.arquivo}.d.ts`, `${i.arquivo}.js`]);
    assert.deepEqual((await readdir(path.join(dist, destino))).sort(), esperados.sort(), estilo);
  }
  assert.deepEqual((await readdir(dist)).sort(), ['brands', 'fa', 'index.d.ts', 'index.js']);
  assert.deepEqual((await readdir(path.join(dist, 'fa'))).sort(), ['regular', 'solid']);
});

test('CT-28.02: todo módulo traz o comentário de atribuição, com a versão e a licença', () => {
  for (const { icone, js } of modulos) assert.ok(js.startsWith(`${atribuicao(versao)}\n`), icone.nome);
  assert.match(atribuicao(versao), /^\/\*! Font Awesome Free \d+\.\d+\.\d+ .*fontawesome\.com\/license\/free.*CC BY 4\.0.*creativecommons\.org\/licenses\/by\/4\.0.*Fonticons.*Converted from SVG.* \*\/$/);
});

test('CT-28.02: o THIRD-PARTY-NOTICES.md traz a atribuição, a versão gerada, as marcas e o contato', async () => {
  const avisos = await readFile(path.join(pasta, 'THIRD-PARTY-NOTICES.md'), 'utf8');
  for (const trecho of [`Font Awesome Free ${versao}`, 'Fonticons, Inc.', 'https://creativecommons.org/licenses/by/4.0/', 'https://fontawesome.com/license/free', 'convertidos de SVG para módulos JavaScript', '@auronforge/tangerine-icons/brands', 'auron.forge@gmail.com']) {
    assert.ok(avisos.includes(trecho), trecho);
  }
});

test('CT-28.03/19: o ícone é só dado (name, viewBox e paths), igual ao original, sem marcação, traço ou cor', () => {
  for (const { icone, exportado } of modulos) {
    assert.deepEqual({ ...exportado }, { [icone.exportacao]: { name: icone.nome, viewBox: icone.viewBox, paths: icone.paths } }, icone.nome);
    assert.match(icone.viewBox, /^0 0 \d+ \d+$/);
    for (const d of icone.paths) assert.match(d, /^[MmLlHhVvCcSsQqTtAaZz0-9eE\s,.-]+$/, icone.nome);
  }
});

test('DA-42b: nomes únicos, em kebab-case, com o prefixo do estilo; exportações fa, far e fab', () => {
  assert.equal(new Set(icones.map((i) => i.nome)).size, icones.length);
  for (const { nome, estilo, exportacao } of icones) {
    assert.match(nome, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    const [prefixo, inicio] = { solid: ['', 'fa'], regular: ['regular-', 'far'], brands: ['brands-', 'fab'] }[estilo];
    assert.ok(nome.startsWith(prefixo) && exportacao.startsWith(inicio), nome);
  }
});

test('DA-42b: o módulo não importa nada e o tipo declarado é TangerineIcon', async () => {
  for (const { icone, js, dts } of modulos) {
    assert.doesNotMatch(js, /^\s*import\b|\bimport\(|\brequire\(/m, icone.nome);
    assert.ok(dts.includes(`export declare const ${icone.exportacao}: TangerineIcon;`), icone.nome);
    const [, origem] = dts.match(/from '(.+)\.js'/);
    await access(path.join(dist, icone.pasta, `${origem}.d.ts`));
  }
});

test('DA-42b: o gerador falha com colisão, prefixo reservado ou contagem diferente', () => {
  assert.doesNotThrow(() => conferir(icones));
  assert.throws(() => conferir(icones.slice(1)), /esperados/);
  const falso = (extra) => [...icones.slice(1), { ...icones[0], ...extra }];
  assert.throws(() => conferir(falso({ nome: icones[1].nome })), /nome repetido/);
  assert.throws(() => conferir(falso({ nome: 'Nome Ruim' })), /nome inválido/);
  assert.throws(() => conferir(falso({ nome: 'tg-novo', arquivo: 'tg-novo' })), /prefixo reservado/);
});

test('CT-28.12/13/22: cada estilo resolve pela sua entrada; nome inexistente e marcas fora de /brands não resolvem', async () => {
  const resolver = (caminho) => import.meta.resolve(`@auronforge/tangerine-icons/${caminho}`);
  assert.ok(resolver('fa/solid/eye.js').endsWith('/dist/fa/solid/eye.js'));
  assert.ok(resolver('fa/regular/eye.js').endsWith('/dist/fa/regular/eye.js'));
  assert.ok(resolver('brands/github.js').endsWith('/dist/brands/github.js'));
  await assert.rejects(import(resolver('fa/solid/nao-existe.js')), { code: 'ERR_MODULE_NOT_FOUND' });
  for (const fora of ['fa/brands/github.js', 'brands', 'fa/solid', 'dist/brands/github.js']) assert.throws(() => resolver(fora), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' }, fora);
});

test('CT-28.15: Font Awesome só em devDependencies, na mesma versão exata; sem efeito colateral e sem export agregado', async () => {
  assert.equal(pacote.sideEffects, false);
  assert.equal(pacote.dependencies, undefined);
  assert.equal(pacote.peerDependencies, undefined);
  assert.deepEqual(pacote.devDependencies, Object.fromEntries(['brands', 'regular', 'solid'].map((e) => [`@fortawesome/free-${e}-svg-icons`, versao])));
  assert.deepEqual(Object.keys(await import(import.meta.resolve('@auronforge/tangerine-icons'))), []);
});

test('CT-28.17: o índice de busca vem do gerador, com aliases e sem desenho, e não entra no pacote publicado', async () => {
  const indice = JSON.parse(await readFile(path.join(pasta, 'indice/icones.json'), 'utf8'));
  assert.deepEqual(indice, indiceDeBusca(icones));
  assert.deepEqual(indice.find((i) => i.nome === 'xmark'), { estilo: 'solid', nome: 'xmark', modulo: 'fa/solid/xmark.js', exportacao: 'faXmark', aliases: ['close', 'multiply', 'remove', 'times'] });
  assert.ok(!pacote.files.includes('indice'));
});
