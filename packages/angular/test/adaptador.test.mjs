// CT-20.01, CT-20.02 e CT-20.04: adaptador Angular no formato menor (DA-39) e fumaça AOT com Angular 21.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import * as pacoteAngular from '../dist/index.js';
import { ELEMENTOS_TANGERINE } from '../dist/generated/elementos.js';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pacote = JSON.parse(await readFile(path.join(pasta, 'package.json'), 'utf8'));

const raizRepo = path.resolve(pasta, '../..');
const gerador = path.join(raizRepo, 'tools/gerar-adaptadores.mjs');
const manifesto = JSON.parse(await readFile(new URL(import.meta.resolve('@auronforge/tangerine-components/custom-elements.json')), 'utf8'));
const classe = manifesto.modules.flatMap((m) => m.declarations).find((d) => d.customElement);
const esperadas = classe.members.filter((m) => m.kind === 'field' && m.privacy === 'public' && !m.static && m.attribute);
/** Roda o gerador em modo de verificação; `manifestoAlternativo` simula um manifesto diferente. */
const verificar = (manifestoAlternativo) =>
  spawnSync('node', [gerador, '--verificar'], { encoding: 'utf8', env: { ...process.env, ...(manifestoAlternativo ? { TG_MANIFESTO: manifestoAlternativo } : {}) } });

test('CT-20.01: os arquivos gerados estão em dia com o manifesto', async () => {
  const r = verificar();
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
});

test('CT-20.02: a API do adaptador bate com o manifesto', () => {
  const [meta] = ELEMENTOS_TANGERINE;
  assert.equal(meta.tag, 'tg-button');
  assert.deepEqual([...meta.propriedades], esperadas.map((p) => p.name));
  assert.deepEqual([...meta.partes], classe.cssParts.map((x) => x.name));
});

test('CT-20.04: formato menor (DA-39/39a): sem constante de schemas, peer só @angular/core, sem ng-packagr nem forms', () => {
  assert.deepEqual(Object.keys(pacoteAngular), [], 'o pacote só registra; sem constante de schemas (DA-39a) e sem metadados públicos');
  assert.deepEqual(Object.keys(pacote.peerDependencies), ['@angular/core']);
  assert.equal(pacote.peerDependencies['@angular/core'], '>=21 <23');
  const todas = JSON.stringify({ ...pacote.dependencies, ...pacote.devDependencies, ...pacote.peerDependencies });
  assert.doesNotMatch(todas, /ng-packagr|@angular\/forms/);
});

function ngc(tsconfig) {
  const bin = path.resolve(pasta, '../../node_modules/.bin/ngc');
  return spawnSync(bin, ['-p', path.join(pasta, 'test/fixture-aot', tsconfig)], { encoding: 'utf8' });
}

test('CT-20.04: app Angular 21 em AOT compila <tg-button> com CUSTOM_ELEMENTS_SCHEMA e o registro do pacote', () => {
  const r = ngc('tsconfig.json');
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
});

test('CT-20.04: controle negativo: sem os esquemas o AOT falha', () => {
  const r = ngc('tsconfig.sem-schema.json');
  assert.notEqual(r.status, 0);
  assert.match(`${r.stdout}${r.stderr}`, /tg-button/);
});

test('CT-20.04: o import de registro sobrevive a um bundler de consumidor (sideEffects)', async () => {
  const { build } = await import('vite');
  // A entrada fica dentro do pacote para que a resolução de módulos funcione como num consumidor do workspace.
  const pastaTmp = await mkdtemp(path.join(pasta, '.tmp-bundle-'));
  const entrada = path.join(pastaTmp, 'entrada.mjs');
  await writeFile(entrada, "import '@auronforge/tangerine-angular';\nconsole.log('app');\n");
  let saida;
  try {
    saida = await build({
    root: pasta,
    logLevel: 'silent',
    configFile: false,
    build: { write: false, minify: false, lib: { entry: entrada, formats: ['es'], fileName: 'app' }, rollupOptions: { external: [/^lit/, /^@lit/] } },
    });
  } finally {
    await rm(pastaTmp, { recursive: true, force: true });
  }
  const codigo = (Array.isArray(saida) ? saida : [saida]).flatMap((s) => s.output).map((o) => o.code ?? '').join('\n');
  assert.match(codigo, /customElements\.define|registrar\(/, 'o registro do tg-button foi removido pelo bundler');
});
