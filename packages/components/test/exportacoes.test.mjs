// CT-17.13: o pacote compilado exporta a classe e os quatro tipos, por button.js e pelo agregado.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (arquivo) => readFile(new URL(`../dist/${arquivo}`, import.meta.url), 'utf8');
const pacote = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('CT-17.13: exports do pacote apontam para button.js e para o agregado', () => {
  assert.equal(pacote.exports['./button.js'].default, './dist/button.js');
  assert.equal(pacote.exports['.'].default, './dist/index.js');
});

for (const arquivo of ['button.d.ts', 'index.d.ts']) {
  test(`CT-17.13: dist/${arquivo} exporta TgButton e os tipos TgButtonColor, TgButtonVariant, TgButtonSize e TgButtonType`, async () => {
    const declaracao = await ler(arquivo);
    assert.match(declaracao, /export \{[^}]*TgButton[^}]*\}|export \* from/);
    if (arquivo === 'button.d.ts') {
      for (const tipo of ['TgButtonColor', 'TgButtonSize', 'TgButtonType', 'TgButtonVariant']) assert.match(declaracao, new RegExp(tipo));
    } else {
      assert.match(declaracao, /export \* from '\.\/button\.js'/);
    }
  });
}

// Importa os módulos compilados pelos alvos de exports, para garantir a exportação em tempo de execução.
for (const [caminho, alvo] of [['./button.js', pacote.exports['./button.js'].default], ['.', pacote.exports['.'].default]]) {
  test(`CT-17.13: ${alvo} exporta TgButton em tempo de execução (${caminho})`, async () => {
    const { readFile: ler2 } = await import('node:fs/promises');
    const js = await ler2(new URL(`../${alvo.replace('./', '')}`, import.meta.url), 'utf8');
    assert.match(js, /export \{[^}]*TgButton[^}]*\}|export \* from '\.\/button\.js'/);
  });
}
