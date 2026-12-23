// HIST-24, critério 3: todo token de tipografia e de espaçamento aparece nas páginas geradas.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const tokens = JSON.parse(await readFile(new URL('../../../packages/tokens/generated/tokens.json', import.meta.url), 'utf8'));
const pagina = (nome) => readFile(new URL(`../dist/fundamentos/${nome}/index.html`, import.meta.url), 'utf8');
const claro = tokens.modes.light;

test('CT-24: a página de Tipografia lista todas as famílias, tamanhos e pesos do tokens.json', async () => {
  const html = await pagina('tipografia');
  const esperados = [
    ...Object.keys(claro.font.family).map((n) => `--tg-font-family-${n}`),
    ...Object.keys(claro.font.size).map((n) => `--tg-font-size-${n}`),
    ...Object.keys(claro.font.weight).map((n) => `--tg-font-weight-${n}`),
  ];
  assert.ok(esperados.length >= 15, 'o tokens.json precisa ter os grupos de fonte');
  for (const nome of esperados) assert.ok(html.includes(`<code>${nome}</code>`), `${nome} ausente da página de Tipografia`);
});

test('CT-24: os valores de tamanho e peso vêm do tokens.json', async () => {
  const html = await pagina('tipografia');
  for (const t of Object.values(claro.font.size)) assert.ok(html.includes(`${t.$value.value} px`), `tamanho ${t.$value.value} px`);
  for (const t of Object.values(claro.font.weight)) assert.ok(html.includes(`<td>${t.$value}</td>`), `peso ${t.$value}`);
});

test('CT-24: a página de Espaçamento lista todo passo da escala, com valor e barra proporcional', async () => {
  const html = await pagina('espacamento');
  for (const [passo, t] of Object.entries(claro.space)) {
    assert.ok(html.includes(`<code>--tg-space-${passo}</code>`), `--tg-space-${passo} ausente`);
    assert.ok(html.includes(`inline-size: ${t.$value.value}px`), `barra de ${t.$value.value}px ausente`);
  }
});

test('CT-24: as duas páginas entram na navegação de Fundamentos, sem tirar Cores', async () => {
  const html = await readFile(new URL('../dist/fundamentos/cores/index.html', import.meta.url), 'utf8');
  for (const rota of ['/fundamentos/cores/', '/fundamentos/tipografia/', '/fundamentos/espacamento/']) assert.ok(html.includes(`href="${rota}"`), rota);
});

test('CT-24: cada página tem os textos de "Quando usar" e "Evitar"', async () => {
  for (const nome of ['tipografia', 'espacamento']) {
    const html = await pagina(nome);
    assert.match(html, /Quando usar/);
    assert.match(html, /Evitar/);
  }
});

test('A11y: toda tabela dos Fundamentos é focável pelo teclado e tem nome acessível (axe scrollable-region-focusable)', async () => {
  for (const nome of ['tipografia', 'espacamento']) {
    const html = await pagina(nome);
    const tabelas = html.match(/<table[^>]*class="tg-tabela[^>]*>/g) ?? [];
    assert.ok(tabelas.length >= 1, `${nome}: nenhuma tabela`);
    for (const t of tabelas) {
      assert.match(t, /tabindex="0"/, `${nome}: ${t}`);
      assert.match(t, /aria-label="[^"]+"/, `${nome}: ${t}`);
    }
  }
});

test('BUG-01: toda amostra "Aa" da página de Cores tem contraste de pelo menos 3:1, e o divisor não tem amostra de texto', async () => {
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const html = await pagina('cores');
  const amostras = [...html.matchAll(/tg-amostra__aa" style="background: (#[0-9a-f]{6}); color: (#[0-9a-f]{6})"/g)];
  assert.ok(amostras.length > 20, 'amostras de texto ausentes');
  for (const [, fundo, frente] of amostras) assert.ok(razao(frente, fundo) >= 3, `Aa ${frente} sobre ${fundo} abaixo de 3:1`);
  assert.ok(html.includes('divisor: não use para texto'));
});
