// CT-11.01 a CT-11.06: fonts.css opcional, sem fonte nos componentes, fallback e exports públicos.
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { lerJson, raiz } from './auxiliar.mjs';

const fontsCss = await readFile(path.join(raiz, 'fonts', 'fonts.css'), 'utf8');
const blocos = [...fontsCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);

test('CT-11.01: fonts.css declara Geist e Geist Mono (400 a 700, swap) e os woff2 existem', async () => {
  assert.equal(blocos.length, 2);
  for (const familia of ['Geist', 'Geist Mono']) {
    const bloco = blocos.find((b) => b.includes(`font-family: "${familia}"`));
    assert.ok(bloco, `sem @font-face de ${familia}`);
    assert.match(bloco, /font-weight:\s*400 700;/);
    assert.match(bloco, /font-display:\s*swap;/);
    const arquivo = bloco.match(/url\("\.\/(fonts\/[^"]+\.woff2)"\)/)?.[1];
    assert.ok(arquivo, `sem url woff2 de ${familia}`);
    await access(path.join(raiz, arquivo));
  }
});

test('CT-11.01: o build copia fonts.css, os woff2 e a licença para o dist', async () => {
  const copiar = await readFile(path.join(raiz, 'scripts', 'copiar-gerados.mjs'), 'utf8');
  assert.match(copiar, /fonts\.css/);
  assert.match(copiar, /'fonts'/);
  await access(path.join(raiz, 'fonts', 'OFL.txt'));
});

test('CT-11.02: nenhum arquivo de fonte dentro de packages/components', async () => {
  const pasta = path.resolve(raiz, '..', 'components');
  const achados = [];
  const varrer = async (dir) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (['node_modules', 'dist'].includes(e.name)) continue;
      const caminho = path.join(dir, e.name);
      if (e.isDirectory()) await varrer(caminho);
      else if (/\.(woff2?|ttf|otf|eot)$/i.test(e.name)) achados.push(caminho);
    }
  };
  await varrer(pasta);
  assert.deepEqual(achados, []);
});

test('CT-11.03: sem fonts.css o tema tem pilha de fallback e não importa fontes', async () => {
  const css = await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8');
  assert.match(css, /--tg-font-family-text: Geist, system-ui, sans-serif;/);
  assert.match(css, /--tg-font-family-mono: "Geist Mono", ui-monospace, monospace;/);
  assert.doesNotMatch(css, /@font-face|fonts\.css|\.woff/);
});

test('CT-11.04: o aviso de terceiros do pacote traz Geist, SIL OFL 1.1 e o copyright', async () => {
  const aviso = await readFile(path.join(raiz, 'THIRD-PARTY-NOTICES.md'), 'utf8');
  assert.match(aviso, /Geist/);
  assert.match(aviso, /SIL Open Font License 1\.1/);
  assert.match(aviso, /Copyright \(c\) 2023 Vercel/);
  const ofl = await readFile(path.join(raiz, 'fonts', 'OFL.txt'), 'utf8');
  assert.match(ofl, /SIL OPEN FONT LICENSE Version 1\.1/);
});

test('CT-11.05: os caminhos públicos do pacote são exatamente os quatro arquivos e o package.json', async () => {
  const pacote = await lerJson(raiz, 'package.json');
  const publicos = Object.keys(pacote.exports).filter((c) => c !== '.' && c !== './package.json').sort();
  assert.deepEqual(publicos, ['./fonts.css', './tangerine.css', './theme-template.css', './tokens.json']);
});

test('CT-11.06: o tokens.json é declarado experimental em 0.x', async () => {
  const json = await lerJson(raiz, 'generated', 'tokens.json');
  assert.match(json.$description, /experimental em 0\.x/);
});
