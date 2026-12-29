// HIST-41 (CT-41.11): página do Skeleton nos três idiomas, com API do manifesto, catálogo en/es completo e a regra do aria-busy no contêiner.
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
const declaracao = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-skeleton');

test('CT-41.11: o catálogo en/es do tg-skeleton cobre todo atributo, part e variável CSS do manifesto', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const itens = [...declaracao.attributes.map((a) => a.fieldName), ...declaracao.cssParts.map((p) => `part:${p.name}`), ...declaracao.cssProperties.map((c) => c.name)];
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-skeleton'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma}`);
});

const PAGINAS = {
  pt: ['componentes/skeleton', /Marque o contêiner com/, /Fazer e evitar/],
  en: ['en/componentes/skeleton', /Mark the container with/, /Do and don’t/],
  es: ['es/componentes/skeleton', /Marca el contenedor con/, /Qué hacer y qué evitar/],
};
for (const [idioma, [rota, regra, fazer]] of Object.entries(PAGINAS)) {
  test(`CT-41.11: a página do Skeleton em ${idioma} traz API, exemplo ao vivo e a regra do aria-busy`, async () => {
    const html = await ler(`../dist/${rota}/index.html`);
    assert.match(html, /data-api="atributos"|data-api="propriedades"/);
    assert.match(html, /<tg-skeleton[^>]*variant="circle"/);
    assert.match(html, /aria-busy=/);
    for (const trecho of [regra, fazer]) assert.match(html, trecho);
  });
}
