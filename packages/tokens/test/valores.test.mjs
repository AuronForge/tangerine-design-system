// CT-07.01 e CT-07.05: a renomeação para inglês não muda nenhum valor e os primitivos não viram variável.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { folhas, lerBlocosCss, lerJson, raiz, resolver } from './auxiliar.mjs';
import { PRIMITIVOS_RENOMEADOS, SEMANTICOS } from './tabela-de-nomes.mjs';

const antigo = path.join(raiz, 'test', 'fixtures', 'marca-tokens');
const novo = path.join(raiz, 'src', 'tokens');

const antigos = {
  primitivos: await lerJson(antigo, 'primitivos.json'),
  claro: await lerJson(antigo, 'tema-claro.json'),
  escuro: await lerJson(antigo, 'tema-escuro.json'),
  tipografia: await lerJson(antigo, 'tipografia.json'),
};
const novos = {
  primitivos: await lerJson(novo, 'primitives.tokens.json'),
  claro: await lerJson(novo, 'theme-light.tokens.json'),
  escuro: await lerJson(novo, 'theme-dark.tokens.json'),
  tipografia: await lerJson(novo, 'typography.tokens.json'),
};
const css = lerBlocosCss(await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8'));

const renomearPrimitivo = (caminho) => caminho.map((parte, i) => (i < 2 ? (PRIMITIVOS_RENOMEADOS[parte] ?? parte) : parte));

function valorAntigo(caminho, arvores) {
  const partes = caminho.split('.');
  for (const arvore of arvores) {
    let no = arvore;
    for (const parte of partes) no = no?.[parte];
    if (no && '$value' in no) return resolver(no.$value, arvores);
  }
  throw new Error(`sem origem: ${caminho}`);
}

function comoCss(valor) {
  if (Array.isArray(valor)) return valor.map((n) => (/\s/.test(n) ? `"${n}"` : n)).join(', ');
  if (valor && typeof valor === 'object') return `${valor.value}${valor.unit}`;
  return String(valor);
}

test('CT-07.01: cada primitivo mantém o valor, só o nome muda para inglês', () => {
  const velhos = folhas(antigos.primitivos);
  const atuais = new Map(folhas(novos.primitivos).map(([c, t]) => [c.join('.'), t]));
  // Primitivos acrescentados depois da renomeação (HIST-36: paletas violeta e teal das cores secundária e terciária).
  const acrescentados = [...atuais.keys()].filter((c) => /^color\.(violet|teal)(-night)?\./.test(c));
  assert.equal(atuais.size - acrescentados.length, velhos.length, 'o número de primitivos mudou');
  for (const [caminho, token] of velhos) {
    const par = atuais.get(renomearPrimitivo(caminho).join('.'));
    assert.ok(par, `primitivo sem correspondente: ${caminho.join('.')}`);
    assert.deepEqual(par.$value, token.$value, `valor mudou em ${caminho.join('.')}`);
    assert.equal(par.$type, token.$type);
  }
});

test('CT-07.01: a tabela cobre todos os semânticos antigos, sem sobra', () => {
  const noTema = [...folhas(antigos.claro), ...folhas(antigos.tipografia)].map(([c]) => c.join('.')).sort();
  assert.deepEqual(SEMANTICOS.map(([nome]) => nome).sort(), noTema);
  assert.equal(new Set(SEMANTICOS.map(([, variavel]) => variavel)).size, SEMANTICOS.length, 'variável repetida na tabela');
});

test('CT-07.01: cada semântico tem o mesmo valor final no CSS gerado, em claro e escuro', () => {
  for (const [caminho, variavel] of SEMANTICOS) {
    const ehFonte = caminho.startsWith('fonte.');
    const claro = comoCss(valorAntigo(caminho, [antigos.primitivos, antigos.claro, antigos.tipografia]));
    assert.equal(css.claro.get(variavel)?.toLowerCase(), claro.toLowerCase(), `claro mudou em ${caminho}`);
    if (ehFonte) continue; // tipografia não muda por modo
    const escuro = comoCss(valorAntigo(caminho, [antigos.primitivos, antigos.escuro]));
    assert.equal(css.escuro.get(variavel)?.toLowerCase(), escuro.toLowerCase(), `escuro mudou em ${caminho}`);
    assert.equal(css.auto.get(variavel), css.escuro.get(variavel), `escuro automático difere do explícito em ${variavel}`);
  }
  assert.ok(novos.claro && novos.escuro && novos.tipografia);
});

test('CT-07.05: nenhum primitivo vira variável CSS', async () => {
  for (const arquivo of ['tangerine.css', 'theme-template.css']) {
    const texto = await readFile(path.join(raiz, 'generated', arquivo), 'utf8');
    assert.doesNotMatch(texto, /--tg-color-(tangerine|graphite|success|warning|error|info|tangerine-night)-\d/, `${arquivo} expõe um primitivo`);
  }
});
