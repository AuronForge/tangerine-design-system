// HIST-15: documentação em pt-BR, en e es com o mesmo caminho relativo, e textos fixos dos componentes por idioma.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { paginasSemParidade } from '../src/lib/paridade.mjs';

const dist = (rota) => readFile(new URL(`../dist/${rota}/index.html`, import.meta.url), 'utf8');
const conteudo = new URL('../src/content/docs/', import.meta.url).pathname;

async function arvore(arquivos) {
  const raiz = await mkdtemp(path.join(tmpdir(), 'tg-paridade-'));
  for (const a of arquivos) {
    await mkdir(path.dirname(path.join(raiz, a)), { recursive: true });
    await writeFile(path.join(raiz, a), '---\ntitle: x\n---\n');
  }
  return raiz;
}

test('CT-15.02/06: página em um só idioma falha e lista a página e os idiomas que faltam', async () => {
  const raiz = await arvore(['a.mdx', 'en/a.mdx', 'es/a.mdx', 'g/b.mdx', 'en/g/b.mdx', 'g/so-pt.mdx']);
  assert.deepEqual(await paginasSemParidade(raiz), [
    { pagina: 'g/b.mdx', faltam: ['es'] },
    { pagina: 'g/so-pt.mdx', faltam: ['en', 'es'] },
  ]);
});

test('CT-15.02/06: com as três versões, passa', async () => {
  const raiz = await arvore(['a.mdx', 'en/a.mdx', 'es/a.mdx']);
  assert.deepEqual(await paginasSemParidade(raiz), []);
});

test('CT-15.06: toda página real da documentação existe em pt-BR, en e es', async () => {
  assert.deepEqual(await paginasSemParidade(conteudo), []);
});

test('CT-15.01/05: o build gera a raiz pt-BR, /en/ e /es/ nos mesmos caminhos, cada um com o seu lang', async () => {
  for (const [prefixo, lang] of [['', 'pt-BR'], ['en/', 'en'], ['es/', 'es-419']]) {
    for (const rota of ['fundamentos/cores', 'fundamentos/tipografia', 'fundamentos/espacamento', 'guias/tema-a-mao']) {
      const html = await dist(`${prefixo}${rota}`);
      assert.match(html, new RegExp(`<html lang="${lang}"`), `${prefixo}${rota}`);
    }
  }
});

test('os textos fixos dos componentes seguem o idioma da página, sem vazar pt nas páginas en e es', async () => {
  const en = await dist('en/fundamentos/cores');
  assert.match(en, /<th>Variable<\/th><th>Light<\/th><th>Dark<\/th>/);
  assert.match(en, /on the surface:/);
  assert.match(en, /\d\.\d\d:1/, 'razão com ponto decimal em en');
  assert.ok(!/sobre a superfície|Variável/.test(en));
  assert.match(await dist('es/fundamentos/cores'), /\d\.\d\d:1/, 'razão com ponto decimal em es-419');
  const es = await dist('es/fundamentos/espacamento');
  assert.match(es, /<th>Medida<\/th>/);
  assert.match(es, /aria-label="Tabla de la escala de espaciado"/);
  const pt = await dist('fundamentos/cores');
  assert.match(pt, /<th>Variável<\/th><th>Claro<\/th><th>Escuro<\/th>/);
  assert.match(pt, /\d,\d\d:1/, 'razão com vírgula decimal em pt');
});

test('o seletor de idioma lista os três idiomas e a barra lateral é traduzida', async () => {
  const html = await dist('en/fundamentos/cores');
  for (const rotulo of ['Português', 'English', 'Español']) assert.ok(html.includes(rotulo), rotulo);
  assert.ok(html.includes('Fundamentals') && html.includes('Guides'));
  assert.ok((await dist('es/guias/tema-a-mao')).includes('Guías'));
});

test('o link do exemplo do tema B aponta para o título do mesmo exemplo nos três idiomas', async () => {
  for (const [rota, ancora] of [['guias/tema-a-mao', 'exemplo-o-tema-b'], ['en/guias/tema-a-mao', 'example-theme-b'], ['es/guias/tema-a-mao', 'ejemplo-el-tema-b']]) {
    const html = await dist(rota);
    assert.ok(html.includes(`id="${ancora}"`), `${rota}: sem o título #${ancora}`);
    assert.ok(html.includes(`href="#${ancora}"`), `${rota}: o link não aponta para #${ancora}`);
  }
});

test('o exemplo de contraste mostrado nas páginas não carrega comentários em português', async () => {
  for (const rota of ['guias/tema-a-mao', 'en/guias/tema-a-mao', 'es/guias/tema-a-mao']) {
    assert.ok(!(await dist(rota)).includes('Luminância relativa'), rota);
  }
});

test('HIST-15 x HIST-27: Changelog, Contribuição e Licenças existem nos três idiomas e o rodapé aponta para Licenças no idioma da página', async () => {
  const esperado = { '': ['/licencas/', 'Licenças'], 'en/': ['/en/licencas/', 'Licenses'], 'es/': ['/es/licencas/', 'Licencias'] };
  for (const [prefixo, [href, rotulo]] of Object.entries(esperado)) {
    for (const rota of ['changelog', 'contribuicao', 'licencas']) {
      const html = await dist(`${prefixo}${rota}`);
      assert.ok(html.includes(`<a href="${href}">${rotulo}</a>`), `${prefixo}${rota}: rodapé`);
    }
  }
  assert.match(await dist('en/licencas'), /<h3[^>]*>License<\/h3>/);
  assert.match(await dist('es/licencas'), /<h3[^>]*>Licencia<\/h3>/);
});
