// CT-21.01 e CT-21.05: o bundle CDN existe, traz Lit e o Button, não é export do pacote e o import de registro
// sobrevive a um bundler de consumidor (sideEffects, B2).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { build } from 'vite';

const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pacote = JSON.parse(await readFile(path.join(pasta, 'package.json'), 'utf8'));

test('CT-21.01: dist/tangerine.js existe, é ESM e traz Lit e o Button', async () => {
  const js = await readFile(path.join(pasta, 'dist/tangerine.js'), 'utf8');
  assert.match(js, /tg-button/);
  assert.match(js, /adoptedStyleSheets/, 'esperava o código do Lit dentro do bundle');
  assert.doesNotMatch(js, /^\s*(import|require)\b.*['"]lit/m, 'o bundle não pode importar o Lit de fora');
  assert.match(js, /export\s*\{/);
});

test('o bundle traz o aviso de copyright do Lit (BSD-3-Clause, cláusula 2), que a minificação não pode descartar', async () => {
  const js = await readFile(path.join(pasta, 'dist/tangerine.js'), 'utf8');
  assert.match(js, /@license/);
  assert.match(js, /Copyright 2017 Google LLC/);
  assert.match(js, /SPDX-License-Identifier: BSD-3-Clause/);
});

test('o THIRD-PARTY-NOTICES.md do pacote lista o Lit com a licença e o copyright', async () => {
  const aviso = await readFile(path.join(pasta, 'THIRD-PARTY-NOTICES.md'), 'utf8');
  assert.match(aviso, /Lit/);
  assert.match(aviso, /BSD-3-Clause/);
  assert.match(aviso, /Copyright 2017 Google LLC/);
  assert.match(aviso, /Redistributions in binary form must reproduce/);
  assert.doesNotMatch(aviso, /não inclui nenhum material de terceiros/);
});

test('CT-21.01: o bundle não fixa NODE_ENV: os avisos de desenvolvimento seguem ligados (DA-22b)', async () => {
  const js = await readFile(path.join(pasta, 'dist/tangerine.js'), 'utf8');
  assert.match(js, /process\.env\.NODE_ENV/);
  assert.match(js, /já está registrado/);
});

test('CT-21.01: tangerine.js entra no pacote por `files`, sem export novo (DA-22b)', () => {
  assert.ok(pacote.files.includes('dist'));
  assert.ok(!Object.keys(pacote.exports).some((c) => c.includes('tangerine.js')));
  assert.throws(() => import.meta.resolve('@auronforge/tangerine-components/tangerine.js'));
});

test('CT-21.05: sideEffects mantém o import de registro no bundle de um consumidor', async () => {
  assert.deepEqual(pacote.sideEffects, ['./dist/**/*.js']);
  // Entrada virtual (sem arquivo temporário): importa o módulo compilado, cujo package.json decide o `sideEffects`.
  const alvo = path.join(pasta, 'dist/button.js');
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
