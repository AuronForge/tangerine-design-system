// HIST-40 (CT-40.13): página do Progress nos três idiomas, com API do manifesto, catálogo en/es completo, quem anuncia o progresso e o valor em texto ao lado.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
const declaracao = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-progress');

test('CT-40.13: o catálogo en/es do tg-progress cobre todo atributo e part do manifesto', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const itens = [...declaracao.attributes.map((a) => a.fieldName), ...declaracao.cssParts.map((p) => `part:${p.name}`)];
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-progress'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma}`);
});

const PAGINAS = {
  pt: ['componentes/progress', /Quem anuncia é o produto/, /mostre o valor em texto ao lado/, /só um apoio visual e não substitui/, /Fazer e evitar/],
  en: ['en/componentes/progress', /The product makes the announcements/, /show the value as text next to it/, /only a visual aid and does not replace/, /Do and don’t/],
  es: ['es/componentes/progress', /Quien anuncia es el producto/, /muestra el valor en texto al lado/, /solo un apoyo visual y no sustituye/, /Qué hacer y qué evitar/],
};
for (const [idioma, [rota, anuncio, valor, apoio, fazer]] of Object.entries(PAGINAS)) {
  test(`CT-40.13: a página do Progress em ${idioma} traz API, exemplo com o valor ao lado, quem anuncia e fazer e evitar`, async () => {
    const html = await ler(`../dist/${rota}/index.html`);
    assert.match(html, /data-api="atributos"|data-api="propriedades"/);
    assert.match(html, /<tg-progress[^>]*value="40"[^>]*><\/tg-progress>\s*40\s?%/);
    for (const trecho of [anuncio, valor, apoio, fazer]) assert.match(html, trecho);
    assert.match(html, /<code[^>]*>aria-live<\/code>/);
  });
}
