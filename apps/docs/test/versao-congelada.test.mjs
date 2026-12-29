// HIST-46 (PR B): pós-processamento das versões congeladas (ADR-0020, item 7).
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { MARCA, posProcessarDist, posProcessarHtml, posProcessarPasta } from '../scripts/pos-processar-versao-congelada.mjs';

const pagina = (lang) => `<!doctype html><html lang="${lang}"><head><title>Button</title></head><body><main>Conteúdo</main></body></html>`;
const opcoes = { versao: '0.2', url: 'https://tangerine-docs.pages.dev/' };

test('injeta a faixa e o noindex uma vez', () => {
  const saida = posProcessarHtml(pagina('pt-BR'), opcoes);
  assert.equal(saida.split(MARCA).length - 1, 1);
  assert.match(saida, /<meta name="robots" content="noindex"><style>header\{position:sticky!important;top:0!important\}html\{scroll-padding-top:3\.75rem\}@media \(min-width:50rem\)\{html\{scroll-padding-top:4\.25rem\}nav\.sidebar\{position:sticky!important;top:var\(--sl-nav-height\);height:calc\(100vh - var\(--sl-nav-height\)\);align-self:flex-start;width:auto!important;margin-bottom:calc\(var\(--sl-nav-height\) - 100vh\)!important\}\.sidebar-pane\{position:static!important;height:100%!important;max-height:none!important;top:auto!important\}\.right-sidebar\{position:sticky!important;top:var\(--sl-nav-height\);height:calc\(100vh - var\(--sl-nav-height\)\);margin-bottom:calc\(var\(--sl-nav-height\) - 100vh\)!important\}\}body>section:first-child\{position:relative;z-index:1\}@media \(max-width:49\.99rem\)\{body>section:first-child p\{padding-right:3\.5rem\}\}\[data-indice-oculto\]\{display:none\}@media \(max-width:71\.99rem\)\{\.right-sidebar\{display:none!important\}\[data-indice-oculto\]\{display:block\}\}<\/style><\/head>/);
  assert.match(saida, /Você está vendo a versão 0\.2\./);
  assert.match(saida, /<a href="https:\/\/tangerine-docs\.pages\.dev\/" style="color:#b3560a;text-decoration:underline">Ir para a versão atual<\/a>/);
});

test('a nota do índice oculto fica abaixo do título, fora da faixa, com o link', () => {
  const comTitulo = '<!doctype html><html lang="pt-BR"><head><title>Button</title></head><body><main><h1>Button</h1><p>Texto</p></main></body></html>';
  const saida = posProcessarHtml(comTitulo, opcoes);
  assert.match(saida, /<\/h1><p data-indice-oculto[^>]*>Nesta versão, o índice &quot;Nesta página&quot; não aparece em telas estreitas\. <a href="https:\/\/tangerine-docs\.pages\.dev\/"[^>]*>Veja a página na versão atual<\/a>\./);
  assert.doesNotMatch(saida.slice(saida.indexOf('<section data-versao-congelada'), saida.indexOf('</section>')), /data-indice-oculto/);
});

test('a gaveta abre com o foco no primeiro item', () => {
  const saida = posProcessarHtml(pagina('pt-BR'), opcoes);
  assert.match(saida, /getElementById\("starlight__sidebar"\)\?\.addEventListener\("toggle"/);
  assert.match(saida, /<\/body>/);
});

test('é idempotente: processar de novo não muda nada', () => {
  const uma = posProcessarHtml(pagina('pt-BR'), opcoes);
  assert.equal(posProcessarHtml(uma, opcoes), uma);
});

test('a faixa é uma região nomeada, sem script, logo no início do body', () => {
  const saida = posProcessarHtml(pagina('en'), opcoes);
  assert.match(saida, /<body><section data-versao-congelada/);
  assert.match(saida, /<section data-versao-congelada aria-label="Documentation version"/);
  assert.doesNotMatch(saida.split('</section>')[0], /<script/i);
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

// Regra de qual versão congelar (proposta do Arquiteto, 29/12): ver apps/docs/scripts/alvo-congelamento.mjs
import { alvoDoCongelamento } from '../scripts/alvo-congelamento.mjs';

const tags = ['v0.1.0', 'v0.2.0-rc.1', 'v0.2.0', 'v0.2.1', 'v0.3.0-rc.1', 'v0.3.0', 'v0.4.0', 'v0.4.1', 'v0.5.0'];

test('0.2.0 não congela nada (a 0.2 é a primeira congelada, na 0.3.0)', () => {
  assert.equal(alvoDoCongelamento('0.2.0', tags.slice(0, 3)).congelar, false);
});

test('0.3.0 congela 0.2, na última patch final', () => {
  assert.deepEqual(alvoDoCongelamento('0.3.0', tags), { congelar: true, minor: '0.2', tag: 'v0.2.1', slug: 'v0-2' });
});

test('0.x.1 e 0.x.y com z ≠ 0 não congelam', () => {
  assert.equal(alvoDoCongelamento('0.3.1', tags).congelar, false);
});

test('1.0.0 congela a última minor da 0.x (0.5, sem o rc)', () => {
  assert.deepEqual(alvoDoCongelamento('1.0.0', tags), { congelar: true, minor: '0.5', tag: 'v0.5.0', slug: 'v0-5' });
});

test('1.1.0 congela a 1.0, sem tocar nas 0.x', () => {
  const com1 = [...tags, 'v1.0.0', 'v1.0.1'];
  assert.deepEqual(alvoDoCongelamento('1.1.0', com1), { congelar: true, minor: '1.0', tag: 'v1.0.1', slug: 'v1-0' });
});

test('2.0.0 congela a última minor da 1.x', () => {
  const com1 = [...tags, 'v1.0.0', 'v1.1.0', 'v1.1.2'];
  assert.deepEqual(alvoDoCongelamento('2.0.0', com1), { congelar: true, minor: '1.1', tag: 'v1.1.2', slug: 'v1-1' });
});

test('sem tag final para congelar, falha com mensagem clara', () => {
  assert.throws(() => alvoDoCongelamento('0.3.0', ['v0.2.0-rc.1']), /Não há tag final v0\.2\.\*/);
});

test('o dist congelado ganha rotas.json e _headers (a tag antiga não tem nenhum dos dois)', async () => {
  const dist = await mkdtemp(join(tmpdir(), 'congelado-'));
  await mkdir(join(dist, 'componentes', 'button'), { recursive: true });
  await writeFile(join(dist, 'index.html'), pagina('pt'));
  await writeFile(join(dist, 'componentes', 'button', 'index.html'), pagina('pt'));
  await writeFile(join(dist, 'sobre.txt'), 'x');
  const cabecalhos = join(dist, '..', `cabecalhos-${Date.now()}`);
  await writeFile(cabecalhos, '/rotas.json\n  Access-Control-Allow-Origin: *\n');
  await posProcessarDist(dist, { ...opcoes, cabecalhos });
  assert.deepEqual(JSON.parse(await readFile(join(dist, 'rotas.json'), 'utf8')), ['/', '/componentes/button/']);
  assert.match(await readFile(join(dist, '_headers'), 'utf8'), /Access-Control-Allow-Origin/);
});

test('a página congelada prende o cabeçalho ao topo ao rolar, sem fixação sobre a faixa', () => {
  const saida = posProcessarHtml(pagina('pt'), opcoes);
  assert.match(saida, /<style>header\{position:sticky!important;top:0!important\}html\{scroll-padding-top:3\.75rem\}@media \(min-width:50rem\)\{html\{scroll-padding-top:4\.25rem\}nav\.sidebar\{position:sticky!important;top:var\(--sl-nav-height\);height:calc\(100vh - var\(--sl-nav-height\)\);align-self:flex-start;width:auto!important;margin-bottom:calc\(var\(--sl-nav-height\) - 100vh\)!important\}\.sidebar-pane\{position:static!important;height:100%!important;max-height:none!important;top:auto!important\}\.right-sidebar\{position:sticky!important;top:var\(--sl-nav-height\);height:calc\(100vh - var\(--sl-nav-height\)\);margin-bottom:calc\(var\(--sl-nav-height\) - 100vh\)!important\}\}body>section:first-child\{position:relative;z-index:1\}@media \(max-width:49\.99rem\)\{body>section:first-child p\{padding-right:3\.5rem\}\}\[data-indice-oculto\]\{display:none\}@media \(max-width:71\.99rem\)\{\.right-sidebar\{display:none!important\}\[data-indice-oculto\]\{display:block\}\}<\/style>/);
  assert.doesNotMatch(saida, /header\{[^}]*z-index/);
});
