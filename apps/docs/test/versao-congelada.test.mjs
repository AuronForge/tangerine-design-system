// HIST-46 (PR B): pós-processamento das versões congeladas (ADR-0020, item 7).
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { MARCA, posProcessarHtml, posProcessarPasta } from '../../../tools/pos-processar-versao-congelada.mjs';

const pagina = (lang) => `<!doctype html><html lang="${lang}"><head><title>Button</title></head><body><main>Conteúdo</main></body></html>`;
const opcoes = { versao: '0.2', url: 'https://tangerine-docs.pages.dev/' };

test('injeta a faixa e o noindex uma vez', () => {
  const saida = posProcessarHtml(pagina('pt-BR'), opcoes);
  assert.equal(saida.split(MARCA).length - 1, 1);
  assert.match(saida, /<meta name="robots" content="noindex"><\/head>/);
  assert.match(saida, /Você está vendo a versão 0\.2\./);
  assert.match(saida, /<a href="https:\/\/tangerine-docs\.pages\.dev\/">Ir para a versão atual<\/a>/);
});

test('é idempotente: processar de novo não muda nada', () => {
  const uma = posProcessarHtml(pagina('pt-BR'), opcoes);
  assert.equal(posProcessarHtml(uma, opcoes), uma);
});

test('a faixa é uma região nomeada e não tem script', () => {
  const saida = posProcessarHtml(pagina('en'), opcoes);
  assert.match(saida, /<section data-versao-congelada aria-label="Documentation version"/);
  assert.doesNotMatch(saida, /<script/i);
  assert.match(saida, /You are viewing version 0\.2\./);
});

test('usa o idioma da página (pt, en e es)', () => {
  assert.match(posProcessarHtml(pagina('es-419'), opcoes), /Estás viendo la versión 0\.2\./);
  assert.match(posProcessarHtml(pagina('fr'), opcoes), /Você está vendo a versão 0\.2\./);
});

test('não duplica o noindex quando a página já tem robots', () => {
  const comRobots = pagina('pt').replace('<title>', '<meta name="robots" content="index"><title>');
  const saida = posProcessarHtml(comRobots, opcoes);
  assert.equal((saida.match(/name="robots"/g) ?? []).length, 1);
});

test('percorre a pasta do dist e devolve quantas páginas mudaram', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'versao-congelada-'));
  await mkdir(join(dist, 'componentes'));
  await writeFile(join(dist, 'index.html'), pagina('pt'));
  await writeFile(join(dist, 'componentes', 'botao.html'), pagina('pt'));
  await writeFile(join(dist, 'sobre.txt'), 'não é html');
  assert.equal(await posProcessarPasta(dist, opcoes), 2);
  assert.equal(await posProcessarPasta(dist, opcoes), 0);
  assert.match(await readFile(join(dist, 'index.html'), 'utf8'), new RegExp(MARCA));
});
