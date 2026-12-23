// HIST-13: paridade dos três catálogos, formato das chaves, quebra por remoção/renomeação e exportações públicas.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { CATALOGOS } from '../dist/mensagens/catalogo.js';

const publicas = JSON.parse(await readFile(new URL('./chaves-publicas.json', import.meta.url), 'utf8'));

function chaves(no, prefixo = '') {
  return Object.entries(no).flatMap(([k, v]) =>
    typeof v === 'object' && v !== null ? chaves(v, `${prefixo}${k}.`) : [`${prefixo}${k}`],
  );
}
const porIdioma = Object.fromEntries(Object.entries(CATALOGOS).map(([idioma, c]) => [idioma, chaves(c).sort()]));

test('CT-13.01: existe um catálogo por idioma (pt, en e es) e cada chave tem texto ou função', () => {
  assert.deepEqual(Object.keys(CATALOGOS).sort(), ['en', 'es', 'pt']);
  const valores = (no) => Object.values(no).flatMap((v) => (typeof v === 'object' ? valores(v) : [v]));
  for (const [idioma, c] of Object.entries(CATALOGOS)) {
    for (const v of valores(c)) assert.ok(typeof v === 'function' || (typeof v === 'string' && v.trim() !== ''), `${idioma}: valor inválido`);
  }
});

test('CT-13.03: os três catálogos têm exatamente as mesmas chaves (falta de tradução falha e aponta a chave)', () => {
  const todas = new Set(Object.values(porIdioma).flat());
  for (const [idioma, lista] of Object.entries(porIdioma)) {
    const faltando = [...todas].filter((k) => !lista.includes(k));
    assert.deepEqual(faltando, [], `faltam em ${idioma}: ${faltando.join(', ')}`);
  }
});

test('CT-13.09: toda chave é nomeDoComponente.chave, em camelCase e inglês', () => {
  for (const chave of porIdioma.pt) {
    assert.match(chave, /^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/, `chave fora do formato: ${chave}`);
  }
});

test('CT-13.10: remover ou renomear uma chave publicada é quebra (DA-31) e falha aqui', () => {
  for (const chave of publicas.chaves) {
    for (const [idioma, lista] of Object.entries(porIdioma)) {
      assert.ok(lista.includes(chave), `a chave publicada ${chave} sumiu de ${idioma}: é quebra (DA-31) e exige o Arquiteto; só então atualize test/chaves-publicas.json`);
    }
  }
});

test('CT-13.10: toda chave do catálogo está na lista publicada (chave nova entra na lista no mesmo PR)', () => {
  const faltando = porIdioma.pt.filter((k) => !publicas.chaves.includes(k));
  assert.deepEqual(faltando, [], `acrescente em test/chaves-publicas.json: ${faltando.join(', ')}`);
});

test('CT-13.06: o agregado exporta setTangerineMessages e os tipos; o resto é interno', async () => {
  const js = await readFile(new URL('../dist/mensagens/index.js', import.meta.url), 'utf8');
  assert.match(js, /export \{ setTangerineMessages \}/);
  const dts = await readFile(new URL('../dist/mensagens/index.d.ts', import.meta.url), 'utf8');
  for (const tipo of ['TangerineLocale', 'TangerineMessages', 'TangerinePartialMessages']) assert.match(dts, new RegExp(tipo));
  assert.doesNotMatch(js + dts, /obterMensagem|aoMudarMensagens|ControladorDeMensagens|CATALOGOS|limparMensagensGlobais/);
  const agregado = await readFile(new URL('../dist/index.d.ts', import.meta.url), 'utf8');
  assert.match(agregado, /export \* from '\.\/mensagens\/index\.js'/);
});

test('CT-13.06: não existe atributo HTML para a propriedade messages (só propriedade JS)', async () => {
  const manifesto = JSON.parse(await readFile(new URL('../dist/custom-elements.json', import.meta.url), 'utf8'));
  const atributos = manifesto.modules.flatMap((m) => m.declarations ?? []).flatMap((d) => (d.attributes ?? []).map((a) => a.name));
  assert.ok(!atributos.includes('messages'));
});
