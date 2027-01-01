// HIST-29 e HIST-30: páginas de Heading, Text e Link (API gerada do manifesto, catálogo en/es, três idiomas).
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
const declaracao = (tag) => manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === tag);
const PAGINAS = { 'tg-heading': 'heading', 'tg-text': 'text', 'tg-link': 'link' };
const ROTAS = { pt: 'componentes', en: 'en/componentes', es: 'es/componentes' };
// Páginas já em quatro abas (HIST-45): a tabela da API fica em `<nome>/api/`.
const COM_ABAS = new Set(['heading', 'text', 'link']);

for (const [tag, pagina] of Object.entries(PAGINAS)) {
  test(`CT-22.04: o catálogo en/es de ${tag} cobre toda propriedade, slot, part e variável CSS do manifesto`, async () => {
    const { DESCRICOES } = await import('../src/api-textos.ts');
    const d = declaracao(tag);
    const itens = [...d.attributes.map((a) => a.fieldName), ...(d.slots?.length ? ['slot'] : []), ...(d.cssParts ?? []).map((p) => `part:${p.name}`), ...(d.cssProperties ?? []).map((c) => c.name)];
    for (const idioma of ['en', 'es']) {
      assert.deepEqual(Object.keys(DESCRICOES[tag][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} de ${tag} fora do manifesto`);
    }
  });

  test(`a página de ${tag} existe nos três idiomas e traz a tabela de propriedades do manifesto`, async () => {
    for (const rota of Object.values(ROTAS)) {
      const html = await ler(`../dist/${rota}/${pagina}/${COM_ABAS.has(pagina) ? 'api/' : ''}index.html`);
      assert.match(html, /data-api="atributos"|data-api="propriedades"/, `${rota}/${pagina} sem a API`);
    }
  });
}

test('CT-30: o exemplo de nova aba nomeia o destino no texto do link, nos três idiomas (WCAG 2.4.4)', async () => {
  for (const rota of Object.values(ROTAS)) {
    const mdx = await ler(`../src/content/docs/${rota.replace('componentes', '')}componentes/link/exemplos.mdx`);
    const exemplo = /<tg-link[^>]*target="_blank"[^>]*>([^<]+)<\/tg-link>/.exec(mdx)?.[1];
    assert.ok(exemplo && exemplo.trim().split(/\s+/).length >= 2, `${rota}: texto do link de nova aba muito genérico (${exemplo})`);
  }
});
