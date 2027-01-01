// CT-20.01, CT-20.02 e CT-20.04: adaptador Angular no formato menor (DA-39) e fumaça AOT com Angular 21.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
// O pacote sai em compilação parcial: no Node, sem o linker do Angular, o JIT do compilador liga as diretivas.
import '@angular/compiler';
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
  const meta = ELEMENTOS_TANGERINE.find((e) => e.tag === 'tg-button');
  assert.equal(meta.tag, 'tg-button');
  assert.deepEqual([...meta.propriedades], esperadas.map((p) => p.name));
  assert.deepEqual([...meta.partes], classe.cssParts.map((x) => x.name));
});

test('DA-39 e DA-47c: o pacote exporta só as diretivas dos campos; peers @angular/core e @angular/forms; sem ng-packagr', () => {
  assert.deepEqual(Object.keys(pacoteAngular).sort(), ['TgCheckedAccessor', 'TgValueAccessor'], 'sem constante de schemas (DA-39a); só as diretivas geradas');
  assert.deepEqual(Object.keys(pacote.peerDependencies).sort(), ['@angular/core', '@angular/forms']);
  assert.equal(pacote.peerDependencies['@angular/core'], '>=21 <23');
  assert.equal(pacote.peerDependencies['@angular/forms'], '>=21 <23');
  assert.doesNotMatch(JSON.stringify({ ...pacote.dependencies, ...pacote.devDependencies }), /ng-packagr/);
});

test('DA-47c: a diretiva sai em compilação parcial (consumidor liga com o linker do Angular) e tem a saída valueChange', async () => {
  const js = await readFile(path.join(pasta, 'dist/generated/acessores.js'), 'utf8');
  assert.match(js, /ɵɵngDeclareDirective/);
  assert.match(js, /outputs: \{ valueChange: "valueChange" \}/);
  assert.match(js, /outputs: \{ checkedChange: "checkedChange" \}/);
  assert.match(js, /tg-checkbox\[formControlName\], tg-checkbox\[formControl\], tg-checkbox\[ngModel\], tg-checkbox\[checked\]/);
  assert.match(js, /tg-switch\[formControlName\], tg-switch\[formControl\], tg-switch\[ngModel\], tg-switch\[checked\]/);
  assert.match(js, /tg-radio-group\[formControlName\], tg-radio-group\[formControl\], tg-radio-group\[ngModel\], tg-radio-group\[value\]/);
  // O Radio Group confirma no `change` e o Text Input no `input`: a diretiva escuta os dois e só age no evento do elemento em que está.
  assert.match(js, /"tg-radio-group": "change", "tg-text-input": "input"/);
  assert.match(js, /tg-password-input\[formControlName\], tg-password-input\[formControl\], tg-password-input\[ngModel\], tg-password-input\[value\]/);
  assert.match(js, /"tg-password-input": "input"/);
  assert.match(js, /tg-text-input\[formControlName\], tg-text-input\[formControl\], tg-text-input\[ngModel\], tg-text-input\[value\]/);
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
  // Entrada virtual (sem arquivo temporário): importa o módulo compilado, cujo package.json decide o `sideEffects`.
  const alvo = path.join(pasta, 'dist/index.js');
  const saida = await build({
    root: pasta,
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'entrada-virtual',
        resolveId: (id) => (id === 'virtual:entrada' ? { id: '\0entrada' } : null),
        load: (id) => (id === '\0entrada' ? `import ${JSON.stringify(alvo)};\nconsole.log('app');\n` : null),
      },
    ],
    build: { write: false, minify: false, rollupOptions: { input: 'virtual:entrada', external: [/^lit/, /^@lit/], output: { format: 'es' } } },
  });
  const codigo = (Array.isArray(saida) ? saida : [saida]).flatMap((s) => s.output).map((o) => o.code ?? '').join('\n');
  assert.match(codigo, /customElements\.define|registrar\(/, 'o registro do tg-button foi removido pelo bundler');
});

// Ir do campo para um botão interno (o de mostrar a senha) não é sair do elemento: não marca o controle como tocado.
for (const nome of ['TgValueAccessor', 'TgCheckedAccessor']) test(`${nome}: o aoTocar ignora o foco que se move dentro do elemento e marca o controle quando o foco sai`, async () => {
  const { Injector, ElementRef, runInInjectionContext } = await import('@angular/core');
  const host = { localName: 'tg-text-input', contains: (n) => n === filho };
  const filho = {};
  const fora = {};
  const injetor = Injector.create({ providers: [{ provide: ElementRef, useValue: new ElementRef(host) }] });
  const diretiva = runInInjectionContext(injetor, () => new pacoteAngular[nome]());
  let toques = 0;
  diretiva.registerOnTouched(() => toques++);
  diretiva.aoTocar({ relatedTarget: host });
  diretiva.aoTocar({ relatedTarget: filho });
  assert.equal(toques, 0, 'foco dentro do elemento');
  diretiva.aoTocar({ relatedTarget: fora });
  diretiva.aoTocar({ relatedTarget: null });
  diretiva.aoTocar();
  assert.equal(toques, 3, 'foco fora do elemento');
});
