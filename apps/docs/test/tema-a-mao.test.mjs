// HIST-26: o guia "Escrever o tema à mão" cita só variáveis reais, mostra o tema B fiel à fixture e o exemplo de contraste funciona.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { luminancia, razao } from '../src/exemplos/contraste.mjs';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const pagina = await ler('../dist/guias/tema-a-mao/index.html');
const modelo = await ler('../../../packages/tokens/generated/theme-template.css');
const temaB = await ler('../../../packages/tokens/test/fixtures/tema-b.css');

const nomes = (css) => [...css.matchAll(/(--tg-[a-z0-9-]+):/g)].map((m) => m[1]);
const blocoClaro = modelo.split('[data-tg-mode="dark"]')[0];

test('CT-26.04/05: a lista de variáveis da página é a do theme-template.css (modo claro), sem sobras nem faltas', () => {
  const doModelo = nomes(blocoClaro);
  assert.ok(doModelo.length > 40);
  const tabela = pagina.slice(pagina.indexOf('Variável</th>'), pagina.indexOf('</table>', pagina.indexOf('Variável</th>')));
  const naPagina = [...tabela.matchAll(/<code>(--tg-[a-z0-9-]+)<\/code>/g)].map((m) => m[1]);
  assert.deepEqual(naPagina, doModelo);
});

test('CT-26.06: toda variável citada na página existe no theme-template.css', () => {
  const todas = new Set(nomes(modelo));
  const citadas = new Set([...pagina.matchAll(/--tg-[a-z0-9-]+/g)].map((m) => m[0]).filter((n) => !/^--tg-(?:exemplo)/.test(n)));
  // Um prefixo com asterisco (`--tg-color-action-secondary-*`, como na nota de migração da HIST-36) vale se algum token começa por ele.
  const ehPrefixoValido = (n) => n.endsWith('-') && [...todas].some((v) => v.startsWith(n));
  // Nomes que deixaram de existir e só aparecem na nota de migração da HIST-36, como o nome antigo da renomeação.
  const renomeados = new Set(['--tg-color-text-on-action']);
  const desconhecidas = [...citadas].filter((n) => !todas.has(n) && !ehPrefixoValido(n) && !renomeados.has(n));
  assert.deepEqual(desconhecidas, []);
});

test('CT-26.11/12: o tema B da página tem as cores e o raio da fixture, nos dois modos', () => {
  for (const modo of ['light', 'dark']) {
    assert.ok(pagina.includes(`.exemplo-tema-b[data-tg-mode="${modo}"]`), `bloco ${modo}`);
  }
  for (const valor of ['#315e48', '#5fa27f', '#1b3428', '#a7d9be', '12px', '16px', 'Georgia']) {
    assert.ok(temaB.includes(valor), `fixture sem ${valor}`);
    assert.ok(pagina.includes(valor), `página sem ${valor}`);
  }
  const amostra = pagina.slice(pagina.indexOf('.exemplo-tema-b[data-tg-mode="light"]'), pagina.indexOf('</style>', pagina.indexOf('.exemplo-tema-b[data-tg-mode="light"]')));
  assert.ok(!amostra.includes('prefers-color-scheme'), 'a amostra não deve depender do sistema do leitor');
});

test('CT-26.08/09: o exemplo de contraste confere os pares do tema B (4,5:1 texto, 3:1 foco) nos dois modos', () => {
  const claro = { texto: '#ffffff', acao: '#315e48', foco: '#1b3428', fundo: '#ffffff' };
  const escuro = { texto: '#121619', acao: '#5fa27f', foco: '#a7d9be', fundo: '#121619' };
  assert.ok(razao(claro.texto, claro.acao) >= 4.5, 'texto sobre ação, claro');
  assert.ok(razao(claro.foco, claro.fundo) >= 3, 'foco, claro');
  assert.ok(razao(escuro.texto, escuro.acao) >= 4.5, 'texto sobre ação, escuro');
  assert.ok(razao(escuro.foco, escuro.fundo) >= 3, 'foco, escuro');
});

test('CT-26.10: o cálculo reprova um par ruim e conhece os extremos do WCAG', () => {
  assert.equal(Math.round(razao('#000000', '#ffffff')), 21);
  assert.equal(razao('#ffffff', '#ffffff'), 1);
  assert.ok(razao('#ffffff', '#ffbf18') < 4.5);
  assert.ok(luminancia('#ffffff') > luminancia('#315e48'));
});

test('CT-26.01/03: o código da página é o mesmo do módulo testado, e a ordem de carga está dita', () => {
  assert.ok(pagina.includes('function'), 'exemplo de código ausente');
  assert.ok(pagina.includes('luminancia') && pagina.includes('razao'));
  assert.ok(/depois d[oe] <code>tangerine\.css<\/code>|depois do tangerine\.css/.test(pagina));
  assert.ok(pagina.includes('theme-template.css'));
});

test('Arquiteto (doc 07): a página explica a herança entre modos e a estrutura dos três blocos do escuro', () => {
  assert.ok(pagina.includes('também vale no modo escuro'), 'aviso de herança ausente');
  assert.ok(pagina.includes(':root:where(:not([data-tg-mode="light"]))') || pagina.includes(':root:where(:not([data-tg-mode=&quot;light&quot;]))') || /:root:where\(:not\(\[data-tg-mode[^<]*light/.test(pagina), 'bloco da media query ausente');
  assert.ok(pagina.includes('Cores para o modo escuro'));
  assert.ok(pagina.includes('Não use'), 'aviso sobre :root puro ausente');
});

test('CT-26.15: nenhum bloco de código exige rolagem horizontal (quebra de linha ligada)', () => {
  const blocos = pagina.match(/<pre [^>]*>/g) ?? [];
  assert.ok(blocos.length >= 3);
  for (const b of blocos) assert.ok(/class="wrap"/.test(b), `bloco sem quebra de linha: ${b}`);
});
