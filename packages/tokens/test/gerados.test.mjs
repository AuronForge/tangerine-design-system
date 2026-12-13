// CT-07.03 e CT-07.04: o build gera os três arquivos e um arquivo editado à mão é detectado.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { gerarTokens } from '../scripts/gerar-tokens.mjs';
import { ARQUIVOS_GERADOS, folhas, lerPasta, raiz } from './auxiliar.mjs';

const temporarias = [];
after(async () => {
  for (const pasta of temporarias) await rm(pasta, { recursive: true, force: true });
});
const pastaTemporaria = async () => {
  const pasta = await mkdtemp(path.join(os.tmpdir(), 'tangerine-tokens-'));
  temporarias.push(pasta);
  return pasta;
};

/** Compara a saída fresca do build com os arquivos versionados; devolve os nomes que diferem. */
async function arquivosDiferentes(versionados) {
  const fresca = await pastaTemporaria();
  await gerarTokens(fresca);
  const esperado = await lerPasta(fresca);
  const atual = await lerPasta(versionados);
  return ARQUIVOS_GERADOS.filter((nome) => esperado[nome] !== atual[nome]);
}

test('CT-07.03: o build gera tangerine.css, theme-template.css e tokens.json', async () => {
  const saida = await pastaTemporaria();
  await gerarTokens(saida);
  const gerados = await lerPasta(saida);
  assert.deepEqual(Object.keys(gerados).sort(), [...ARQUIVOS_GERADOS].sort());
  assert.match(gerados['tangerine.css'], /--tg-color-action-primary: #b3560a;/);
  assert.match(gerados['tangerine.css'], /--tg-color-action-primary-hover: #8a4108;/, 'o mesmo grupo gera o token e o estado ($root)');
  assert.doesNotMatch(gerados['tangerine.css'], /\$root/);
});

test('CT-07.03: tokens.json está resolvido (sem referências) e declara a versão DTCG 2025.10', async () => {
  const json = JSON.parse(await readFile(path.join(raiz, 'generated', 'tokens.json'), 'utf8'));
  assert.equal(json.dtcgVersion, '2025.10');
  for (const arvore of [json.primitives, json.modes.light, json.modes.dark]) {
    const todas = folhas(arvore);
    assert.ok(todas.length > 0);
    for (const [caminho, token] of todas) {
      assert.ok(token.$type, `${caminho.join('.')} sem $type`);
      assert.ok(!(typeof token.$value === 'string' && token.$value.startsWith('{')), `${caminho.join('.')} ainda é referência`);
    }
  }
});

test('CT-07.04: os arquivos versionados em generated/ são iguais à saída do build', async () => {
  assert.deepEqual(await arquivosDiferentes(path.join(raiz, 'generated')), [], 'rode `nx build tangerine-tokens` e versione generated/');
});

test('CT-07.04 (negativo): um arquivo editado à mão é detectado', async () => {
  const copia = await pastaTemporaria();
  await gerarTokens(copia);
  await writeFile(path.join(copia, 'tangerine.css'), `${await readFile(path.join(copia, 'tangerine.css'), 'utf8')}\n/* editado à mão */\n`);
  assert.deepEqual(await arquivosDiferentes(copia), ['tangerine.css']);
});
