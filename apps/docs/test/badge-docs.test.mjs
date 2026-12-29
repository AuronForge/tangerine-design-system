// HIST-38 (CT-38.15): página do Badge nos três idiomas, com API do manifesto, catálogo en/es completo, "Quando usar Badge ou Chip" e "Fazer e evitar".
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
const declaracao = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-badge');

test('CT-38.15: o catálogo en/es do tg-badge cobre todo atributo, part e variável CSS do manifesto', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const itens = [...declaracao.attributes.map((a) => a.fieldName), ...(declaracao.cssParts ?? []).map((p) => `part:${p.name}`), ...(declaracao.cssProperties ?? []).map((c) => c.name)];
  for (const idioma of ['en', 'es']) assert.deepEqual(Object.keys(DESCRICOES['tg-badge'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma}`);
});

const PAGINAS = {
  pt: ['componentes/badge', /Quando usar Badge ou Chip/, /Fazer e evitar/, /accessible-label/],
  en: ['en/componentes/badge', /When to use Badge or Chip/, /Do and don’t/, /accessible-label/],
  es: ['es/componentes/badge', /Cuándo usar Badge o Chip/, /Qué hacer y qué evitar/, /accessible-label/],
};
for (const [idioma, [rota, quando, fazer, ponto]] of Object.entries(PAGINAS)) {
  test(`CT-38.15: a página do Badge em ${idioma} traz API, exemplos, quando usar, fazer e evitar e o aviso do ponto`, async () => {
    // A página tem quatro abas (HIST-45): a soma delas é a página de antes.
    const html = (await Promise.all(['', 'exemplos/', 'api/', 'acessibilidade/'].map((aba) => ler(`../dist/${rota}/${aba}index.html`)))).join('\n');
    assert.match(html, /data-api="atributos"|data-api="propriedades"/);
    assert.match(html, /<tg-badge[^>]*count=/);
    assert.match(html, quando);
    assert.match(html, fazer);
    assert.match(html, ponto);
  });
}
