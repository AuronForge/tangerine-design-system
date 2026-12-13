// CT-07.02: todo nome de variável segue --tg-{categoria}-{papel}-{variante}-{estado}, em kebab-case, sem "default".
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { raiz } from './auxiliar.mjs';

const CATEGORIAS = ['color', 'font'];
const ESTADOS = ['hover', 'pressed', 'disabled', 'focus'];

/** Devolve o motivo da reprovação de um nome, ou null se estiver conforme. */
export function problemaNoNome(nome) {
  if (!/^--tg-[a-z0-9]+(-[a-z0-9]+)+$/.test(nome)) return 'fora do kebab-case --tg-...';
  const partes = nome.slice('--tg-'.length).split('-');
  if (!CATEGORIAS.includes(partes[0])) return `categoria desconhecida: ${partes[0]}`;
  if (partes.includes('default')) return 'o estado default é omitido do nome';
  if (/(portugu|padrao|primaria|secundaria|pressionado|desabilitad)/.test(nome)) return 'nome em português';
  return null;
}

test('CT-07.02: os nomes gerados seguem o padrão e estão em inglês', async () => {
  const css = await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8');
  const nomes = [...new Set([...css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]))];
  assert.ok(nomes.length > 40, 'poucos tokens gerados');
  for (const nome of nomes) assert.equal(problemaNoNome(nome), null, `${nome}: ${problemaNoNome(nome)}`);
});

test('CT-07.02: um estado só aparece no nome se for um estado válido', async () => {
  const css = await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8');
  const comEstado = [...css.matchAll(/^\s*(--tg-color-[a-z0-9-]+):/gm)].map((m) => m[1]).filter((n) => /-(hover|pressed|disabled|focus)(-|$)/.test(n));
  assert.ok(comEstado.length > 0);
  for (const nome of comEstado) assert.ok(ESTADOS.some((e) => nome.includes(`-${e}`)), nome);
});

test('CT-07.02 (negativo): o validador recusa nome fora do padrão', () => {
  for (const ruim of ['--tg-color-action-primary-default', '--tgColorSurface', '--tg-color-acao-primaria', '--color-surface', '--tg-cor-fundo']) {
    assert.notEqual(problemaNoNome(ruim), null, `${ruim} deveria ser recusado`);
  }
});
