// HIST-28: manifesto, exportações e bundles do <tg-icon> e do registro de ícones.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (arquivo) => readFile(path.join(pasta, arquivo), 'utf8');
const pacote = JSON.parse(await ler('package.json'));
const manifesto = JSON.parse(await ler('dist/custom-elements.json'));
const icone = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-icon');
const bundle = await ler('dist/tangerine.js');
const ATRIBUICAO = /\/\*! Font Awesome Free [\d.]+ [^*]*CC BY 4\.0[^*]*Fonticons, Inc\.[^*]*\*\//g;
/** Desenhos de ícone num código, pelo viewBox do dado. */
const desenhos = (codigo) => codigo.match(/viewBox: ?["'`]0 0 \d+ \d+["'`]/g) ?? [];

/** Bundle minificado de um produto que tem só esta entrada. */
async function empacotar(entrada, output = {}) {
  const saida = await build({
    root: pasta,
    configFile: false,
    logLevel: 'silent',
    plugins: [{ name: 'entrada-virtual', resolveId: (id) => (id === 'virtual:entrada' ? { id: '\0entrada' } : null), load: (id) => (id === '\0entrada' ? entrada : null) }],
    build: { write: false, minify: true, rollupOptions: { input: 'virtual:entrada', output: { format: 'es', ...output } } },
  });
  return (Array.isArray(saida) ? saida : [saida]).flatMap((s) => s.output).map((o) => o.code ?? '').join('\n');
}
const modulo = (caminho) => JSON.stringify(fileURLToPath(import.meta.resolve(`@auronforge/tangerine-icons/${caminho}`)));

test('DA-42: o manifesto descreve o tg-icon exatamente como o contrato', () => {
  assert.equal(icone.name, 'TgIcon');
  assert.deepEqual(
    icone.attributes.map((a) => [a.fieldName, a.name, a.type.text, a.default]),
    [['name', 'name', 'string', "''"], ['label', 'label', 'string', "''"], ['size', 'size', 'TgIconSize', "'md'"]],
  );
  assert.deepEqual(icone.members.filter((m) => m.kind === 'field' && !m.static && m.privacy === 'public').map((m) => m.name), ['name', 'label', 'size']);
  assert.deepEqual(icone.members.filter((m) => m.kind === 'method' && m.privacy !== 'private'), []);
  assert.deepEqual(icone.cssParts.map((p) => p.name), ['svg']);
  assert.deepEqual(icone.cssProperties.map((p) => [p.name, p.default]), [['--tg-icon-size-sm', '1rem'], ['--tg-icon-size-md', '1.5rem'], ['--tg-icon-size-lg', '2rem']]);
  assert.equal(icone.slots, undefined);
  assert.equal(icone.events, undefined);
});

test('os três tamanhos têm no CSS e no modelo de tema o mesmo valor do manifesto', async () => {
  const css = await ler('dist/icon/icon.styles.js');
  const modelo = await ler('../tokens/generated/theme-template.css');
  for (const { name, default: valor } of icone.cssProperties) {
    assert.ok(css.includes(`var(${name}, ${valor})`), name);
    assert.ok(modelo.includes(`/* ${name}: ${valor}; */`), name);
  }
});

test('DA-42: registerIcons e TangerineIcon saem do agregado; TgIcon sai de icon.js e do agregado; o resto é interno', async () => {
  assert.equal(pacote.exports['./icon.js'].default, './dist/icon.js');
  const agregado = await import('../dist/index.js');
  assert.equal(typeof agregado.registerIcons, 'function');
  assert.equal(agregado.TgIcon, (await import('../dist/icon.js')).TgIcon);
  for (const interno of ['obterIcone', 'aoRegistrarIcone', 'ICONES_INTERNOS', 'ControladorDeIcone']) assert.equal(agregado[interno], undefined, interno);
  assert.match(await ler('dist/index.d.ts'), /export type \{ TangerineIcon \} from '@auronforge\/tangerine-icons'/);
});

test('CT-28.02: a atribuição do Font Awesome acompanha os ícones no bundle de CDN', () => {
  assert.equal(bundle.match(ATRIBUICAO)?.length, 15);
  assert.match(bundle, /@license/, 'o aviso de licença do Lit também fica');
});

test('CT-28.02: a atribuição de cada estilo sobrevive à minificação que preserva comentários de licença', async () => {
  for (const [caminho, nome] of [['fa/solid/eye.js', 'faEye'], ['fa/regular/eye.js', 'farEye'], ['brands/github.js', 'fabGithub']]) {
    const codigo = await empacotar(`import { ${nome} } from ${modulo(caminho)}; console.log(${nome});`, { comments: { legal: true } });
    assert.equal(codigo.match(ATRIBUICAO)?.length, 1, caminho);
  }
});

test('CT-28.14: quem importa um ícone recebe só esse ícone (até 2 KB minificado)', async () => {
  const codigo = await empacotar(`import { faCalendar } from ${modulo('fa/solid/calendar.js')}; console.log(faCalendar);`);
  assert.equal(desenhos(codigo).length, 1);
  assert.ok(codigo.length < 2048, `${codigo.length} bytes`);
});

test('DA-42a/b: o bundle de CDN leva só os 15 ícones internos, todos do estilo sólido, e fica no limite de tamanho', async () => {
  assert.equal(desenhos(bundle).length, 15);
  const { ICONES_INTERNOS } = await import('../dist/icon/icones-internos.js');
  assert.deepEqual(ICONES_INTERNOS.filter((i) => /^(regular|brands|tg)-/.test(i.name)), []);
  // Medido: 22,9 KB com gzip (21,0 KB antes da HIST-34, que acrescentou o Radio Group e o Radio; 20,2 KB antes da HIST-35, que acrescentou o Switch e o texto de estado; 19,0 KB antes da HIST-33, que acrescentou a divisão da base, o mixin marcável, o Checkbox e o ícone minus; 16,4 KB antes da HIST-32; 12,7 KB antes da E06), teto de 23,5 KB (DA-42d, DA-43b). Um componente novo atualiza o limite na sua história.
  const tamanho = gzipSync(bundle).length;
  assert.ok(tamanho <= 23_500, `${tamanho} bytes com gzip`);
});
