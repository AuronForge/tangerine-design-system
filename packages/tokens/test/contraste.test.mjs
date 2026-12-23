import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lerBlocosCss, luminancia, modosEfetivos, razao, validarPares } from './auxiliar.mjs';

const ler = (caminho) => readFile(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8');
const { pares } = JSON.parse(await ler('./pares-de-contraste.json'));
const padrao = lerBlocosCss(await ler('../generated/tangerine.css'));
const temaB = lerBlocosCss(await ler('../../../tools/fixtures/tema-b.css'));

function falhasDoTema(produto) {
  const modos = modosEfetivos(padrao, produto);
  return Object.entries({ claro: modos.claro, escuro: modos.escuro, 'escuro automático': modos.auto }).flatMap(([nome, cores]) =>
    validarPares(pares, cores, nome),
  );
}

test('CT-09.04: a função de contraste confere valores conhecidos do WCAG', () => {
  assert.equal(razao('#000000', '#ffffff').toFixed(2), '21.00');
  assert.equal(razao('#777777', '#ffffff').toFixed(2), '4.48');
});

test('CT-09.04: pares do tema padrão cumprem 4,5:1 (texto) e 3:1 (borda e foco), em claro, escuro e escuro automático', () => {
  assert.deepEqual(falhasDoTema(), []);
});

test('CT-10.04: o tema B cumpre os mesmos pares nos dois modos', () => {
  assert.ok(temaB.claro.size > 0 && temaB.escuro.size > 0 && temaB.auto.size > 0, 'a folha do tema B precisa ter os três blocos');
  assert.deepEqual(falhasDoTema(temaB), []);
});

test('CT-09.04: a validação registra um par abaixo do mínimo, token inexistente e cor fora do formato', () => {
  const cores = new Map([['--tg-a', '#aaaaaa'], ['--tg-b', '#ffffff']]);
  assert.equal(validarPares([{ frente: 'a', fundo: 'b', minimo: 4.5 }], cores, 'claro').length, 1);
  assert.equal(validarPares([{ frente: 'a', fundo: 'b', minimo: 1.5 }], cores, 'claro').length, 0);
  assert.equal(validarPares([{ frente: 'a', fundo: 'x', minimo: 3 }], cores, 'claro').length, 1);
  assert.throws(() => luminancia('rgb(0, 0, 0)'), /formato/);
  assert.equal(falhasDoTema({ claro: new Map([['--tg-color-text-primary', '#fafafa']]), escuro: new Map(), auto: new Map() }).length > 0, true);
});
