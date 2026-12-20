import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { lerBlocosCss } from './auxiliar.mjs';

const ler = (caminho) => readFile(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8');

/** Luminância relativa WCAG 2.x de uma cor #rrggbb. */
export function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function razao(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

test('CT-09.04: a função de contraste confere valores conhecidos do WCAG', () => {
  assert.equal(razao('#000000', '#ffffff').toFixed(2), '21.00');
  assert.equal(razao('#777777', '#ffffff').toFixed(2), '4.48');
});

test('CT-09.04: pares do tema padrão cumprem 4,5:1 (texto) e 3:1 (borda e foco), em claro e escuro', async () => {
  const { pares } = JSON.parse(await ler('./pares-de-contraste.json'));
  const { claro, escuro, auto } = lerBlocosCss(await ler('../generated/tangerine.css'));
  const falhas = [];
  for (const [modo, cores] of [
    ['claro', claro],
    ['escuro', new Map([...claro, ...escuro])],
    ['escuro automático', new Map([...claro, ...auto])],
  ]) {
    for (const { frente, fundo, minimo } of pares) {
      const a = cores.get(`--tg-${frente}`);
      const b = cores.get(`--tg-${fundo}`);
      assert.ok(a && b, `par com token inexistente: ${frente} / ${fundo}`);
      const valor = razao(a, b);
      if (valor < minimo) falhas.push(`${modo}: ${frente} (${a}) sobre ${fundo} (${b}) = ${valor.toFixed(2)}:1, mínimo ${minimo}:1`);
    }
  }
  assert.deepEqual(falhas, []);
});

test('CT-09.04: um par abaixo do mínimo falha', () => {
  assert.ok(razao('#777777', '#ffffff') < 4.5);
  assert.ok(razao('#aaaaaa', '#ffffff') < 3);
});
