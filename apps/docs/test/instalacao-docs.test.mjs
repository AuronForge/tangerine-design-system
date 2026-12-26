// HIST-25: as páginas de instalação existem nas três árvores, citam as versões mínimas dos peerDependencies e usam o código dos exemplos executáveis.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const ARVORES = { pt: '../src/content/docs/guias/', en: '../src/content/docs/en/guias/', es: '../src/content/docs/es/guias/' };
const PAGINAS = ['instalacao', 'instalacao-html', 'instalacao-react', 'instalacao-angular'];

test('CA1: um guia por framework (HTML, React, Angular) e um índice, em pt, en e es', async () => {
  for (const arvore of Object.values(ARVORES)) {
    for (const pagina of PAGINAS) assert.ok((await ler(`${arvore}${pagina}.mdx`)).length > 200, `${arvore}${pagina}`);
  }
});

test('CA6: as versões mínimas do índice vêm dos peerDependencies dos pacotes', async () => {
  const react = JSON.parse(await ler('../../../packages/react/package.json')).peerDependencies.react;
  const angular = JSON.parse(await ler('../../../packages/angular/package.json')).peerDependencies['@angular/core'];
  assert.equal(react, '>=19');
  assert.equal(angular, '>=21 <23');
  const indice = await ler(`${ARVORES.pt}instalacao.mdx`);
  assert.match(indice, /React 19 ou superior/);
  assert.match(indice, /Angular 21 ou 22/);
  assert.match(await ler(`${ARVORES.en}instalacao.mdx`), /React 19 or later and Angular 21 or 22/);
  assert.match(await ler(`${ARVORES.es}instalacao.mdx`), /React 19 o posterior y Angular 21 o 22/);
});

test('CA3 e DA-47b: o código do React e do Angular vem dos exemplos executáveis, com adaptadores, schema e submit', async () => {
  const app = await ler('../exemplos-instalacao/react/src/App.jsx');
  const formulario = await ler('../exemplos-instalacao/react-formulario/src/App.jsx');
  const angular = await ler('../exemplos-instalacao/angular/src/app/app.component.ts');
  assert.match(app, /@auronforge\/tangerine-react/);
  assert.match(formulario, /react-hook-form/);
  assert.match(formulario, /type="submit"/);
  assert.match(angular, /CUSTOM_ELEMENTS_SCHEMA/);
  for (const arvore of Object.values(ARVORES)) {
    const react = await ler(`${arvore}instalacao-react.mdx`);
    assert.match(react, /exemplos-instalacao\/react\/src\/App\.jsx\?raw/);
    assert.match(react, /exemplos-instalacao\/react-formulario\/src\/App\.jsx\?raw/);
    assert.match(await ler(`${arvore}instalacao-angular.mdx`), /exemplos-instalacao\/angular\/src\/app\/app\.component\.ts\?raw/);
    assert.doesNotMatch(react, /TgTextInput/, 'o campo de texto só entra depois da E07');
  }
});

test('Arquiteto (#62): o guia HTML fixa a faixa @0.1 da CDN e recomenda a versão exata em produção', async () => {
  for (const arvore of Object.values(ARVORES)) {
    const html = await ler(`${arvore}instalacao-html.mdx`);
    assert.match(html, /tangerine-components@0\.1\/dist\/tangerine\.js/);
    assert.match(html, /tangerine-tokens@0\.1\/dist\/tangerine\.css/);
    assert.match(html, /@0\.1\.0/);
  }
  assert.match(await ler('../exemplos-instalacao/html/index.html'), /tangerine-components@0\.1\/dist/);
});

test('CA4: cada guia termina com o link do playground do Button', async () => {
  for (const arvore of Object.values(ARVORES)) {
    for (const pagina of ['instalacao-html', 'instalacao-react', 'instalacao-angular']) {
      assert.match(await ler(`${arvore}${pagina}.mdx`), /<PlaygroundLink story="button-playground"/, `${arvore}${pagina}`);
    }
  }
});

test('Documentação (#64): as trocas de rótulo por idioma (replaceAll) ainda casam com o texto dos exemplos executados', async () => {
  const fontes = {
    react: await ler('../exemplos-instalacao/react/src/App.jsx'),
    formulario: await ler('../exemplos-instalacao/react-formulario/src/App.jsx'),
    angular: await ler('../exemplos-instalacao/angular/src/app/app.component.ts'),
  };
  const usadas = new Map([
    ['instalacao-react', [['react', 'Salvar'], ['formulario', 'Salvar'], ['formulario', 'Nome'], ['formulario', 'Enviado: ']]],
    ['instalacao-angular', [['angular', 'Salvar']]],
  ]);
  for (const arvore of [ARVORES.en, ARVORES.es]) {
    for (const [pagina, trocas] of usadas) {
      const mdx = await ler(`${arvore}${pagina}.mdx`);
      for (const [fonte, rotulo] of trocas) {
        assert.ok(fontes[fonte].includes(rotulo), `o exemplo ${fonte} não tem mais "${rotulo}": ajuste as trocas de ${arvore}${pagina}`);
        assert.ok(mdx.includes(`replaceAll('${rotulo}'`), `${arvore}${pagina} não troca "${rotulo}"`);
      }
      assert.doesNotMatch(mdx.replace(/replaceAll\('[^']*'/g, ''), /Salvar/, `${arvore}${pagina}: sobrou Salvar fora da troca`);
    }
  }
});

test('Arquiteto (#64): o .nxignore não ignora a pasta dos exemplos inteira, para o build do docs enxergar o código importado por ?raw', async () => {
  const nxignore = (await ler('../../../.nxignore')).split('\n').map((l) => l.trim()).filter(Boolean);
  assert.ok(!nxignore.some((l) => /^\/?apps\/docs\/exemplos-instalacao\/?\*{0,2}\/?$/.test(l)), 'a pasta inteira está ignorada');
  assert.ok(nxignore.includes('apps/docs/exemplos-instalacao/**/package.json'));
  assert.ok(nxignore.includes('apps/docs/exemplos-instalacao/**/node_modules/'));
  const eslint = await ler('../../../eslint.config.mjs');
  assert.match(eslint, /apps\/docs\/exemplos-instalacao/, 'os exemplos têm dependências próprias e ficam fora do eslint');
  assert.match(eslint, /\{projectRoot\}\/exemplos-instalacao\/\*\*/, 'o dependency-checks precisa ignorar os exemplos');
});
