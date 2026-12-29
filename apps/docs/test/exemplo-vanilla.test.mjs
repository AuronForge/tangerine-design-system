// CT-21.03: o exemplo em HTML puro usa o bundle CDN sem build e a cópia do bundle é gerada, não versionada.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (caminho) => readFile(path.join(raiz, caminho), 'utf8');

test('CT-21.03: a página usa o bundle por <script type="module"> e declara tg-button, sem build', async () => {
  const html = await ler('public/exemplos/button-vanilla.html');
  assert.match(html, /<script type="module" src="\.\/tangerine\.js"><\/script>/);
  assert.match(html, /<tg-button[^>]*label="Salvar"/);
  assert.doesNotMatch(html, /<script[^>]*src="[^"]*(react|angular|bundle\.[a-f0-9]+)/);
});

test('CT-21.03: o build do docs copia o bundle do pacote de componentes antes do astro build', async () => {
  const projeto = JSON.parse(await ler('project.json'));
  assert.match(projeto.targets.build.options.command, /^node scripts\/copiar-bundle\.mjs &&.* astro build/);
  const script = await ler('scripts/copiar-bundle.mjs');
  assert.match(script, /packages\/components\/dist\/tangerine\.js/);
});

test('CT-21.03: a cópia gerada do bundle não é versionada', async () => {
  const gitignore = await readFile(path.resolve(raiz, '../../.gitignore'), 'utf8');
  assert.match(gitignore, /apps\/docs\/public\/exemplos\/tangerine\.js/);
});
