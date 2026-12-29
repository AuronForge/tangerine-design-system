// CHANGELOG.md gerado das GitHub Releases (apps/docs/src/lib/gerar-changelog.mjs, chamado por .github/workflows/changelog.yml).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { atualizarChangelog, resumirCorpo } from '../src/lib/gerar-changelog.mjs';

const REPO = 'https://github.com/AuronForge/tangerine-design-system';
const release = (versao, body, extra = {}) => ({ tag_name: `v${versao}`, body, published_at: '2027-01-15T12:00:00Z', draft: false, prerelease: false, ...extra });
const ATUAL = `# Changelog

Introdução.

## [0.2.0] - em validação

Texto escrito à mão.

## [0.1.0] - 2026-12-24

Primeira.

[0.2.0]: ${REPO}/compare/v0.1.0...release
[0.1.0]: ${REPO}/releases/tag/v0.1.0
`;
const V01 = release('0.1.0', 'corpo', { published_at: '2026-12-24T21:44:00Z' });
const CORPO = `## 0.3.0 (2027-01-15)

### Funcionalidades

- **components:** registro e <tg-checkbox> (HIST-33) ([aaa1111](${REPO}/commit/aaa1111))
- ⚠️  **tokens:** renomeia o token x ([bbb2222](${REPO}/commit/bbb2222))
- **docs:** página nova ([ccc3333](${REPO}/commit/ccc3333))
- **react,docs:** adaptador ([ddd4444](${REPO}/commit/ddd4444))
- sem escopo ([eee5555](${REPO}/commit/eee5555))

### Correções

- **storybook:** só na vitrine ([fff6666](${REPO}/commit/fff6666))

### ⚠️  Breaking Changes

- **tokens:** renomeia o token x  ([bbb2222](${REPO}/commit/bbb2222))
  troque --tg-x por --tg-y.
`;

test('versão final nova ganha seção no topo, com data e link, e a que estava em validação só troca a data', () => {
  const novo = atualizarChangelog(ATUAL, [release('0.3.0', CORPO), release('0.2.0', 'ignorado', { published_at: '2026-12-30T10:00:00Z' }), V01]);
  assert.deepEqual([...novo.matchAll(/^## (.+)$/gm)].map((m) => m[1]), ['[0.3.0] - 2027-01-15', '[0.2.0] - 2026-12-30', '[0.1.0] - 2026-12-24']);
  assert.ok(novo.startsWith('# Changelog\n\nIntrodução.\n\n## [0.3.0]'));
  assert.ok(novo.includes('Texto escrito à mão.') && !novo.includes('ignorado'));
  assert.ok(novo.endsWith(`[0.3.0]: ${REPO}/compare/v0.2.0...v0.3.0\n[0.2.0]: ${REPO}/compare/v0.1.0...v0.2.0\n[0.1.0]: ${REPO}/releases/tag/v0.1.0\n`));
  assert.equal(atualizarChangelog(novo, [release('0.3.0', CORPO), release('0.2.0', '', { published_at: '2026-12-30T10:00:00Z' }), V01]), novo, 'rodar de novo não muda nada');
});

test('RC e rascunho não entram', () => {
  assert.equal(atualizarChangelog(ATUAL, [release('0.2.0-rc.1', CORPO, { prerelease: true }), release('0.3.0', CORPO, { draft: true }), V01]), ATUAL);
});

test('o corpo perde o que não chega aos pacotes e o número da história, e as quebras vêm primeiro com a migração', () => {
  const texto = resumirCorpo(CORPO);
  assert.deepEqual([...texto.matchAll(/^### (.+)$/gm)].map((m) => m[1]), ['Quebras', 'Funcionalidades']);
  assert.ok(texto.includes('  troque --tg-x por --tg-y.'));
  assert.ok(texto.includes('**react,docs:**') && texto.includes('- sem escopo'));
  assert.ok(texto.includes('registro e `<tg-checkbox>` ([aaa1111]'), 'tag vira código');
  assert.ok(!/página nova|vitrine|HIST-/.test(texto), texto);
});

test('release sem mudança nos pacotes diz isso, em vez de uma seção vazia', () => {
  assert.equal(resumirCorpo('This was a version bump only, there were no code changes.'), 'Sem mudanças para quem usa os pacotes.');
});

test('seção fora do formato para a geração, em vez de sumir do arquivo', () => {
  assert.throws(() => atualizarChangelog(ATUAL.replace('[0.2.0] - em', 'Não publicado em'), [V01]), /fora do formato/);
});

test('o CHANGELOG.md do repositório é o que o gerador escreve: aplicar sem release nova não o altera', async () => {
  const atual = await readFile(new URL('../../../CHANGELOG.md', import.meta.url), 'utf8');
  assert.equal(atualizarChangelog(atual, []), atual);
});
