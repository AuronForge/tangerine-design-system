// HIST-22: página do Button (API gerada do manifesto, exemplos em abas, link do playground, idiomas).
// Depende do `build` do docs.
import { GLOBAIS, idDaStory } from '@auronforge/tangerine-contrato-playground';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
// A página do Button tem quatro abas (HIST-45): cada uma é uma página. `pagina` é a Visão geral.
const pagina = await ler('../dist/componentes/button/index.html');
const paginaExemplos = await ler('../dist/componentes/button/exemplos/index.html');
const paginaApi = await ler('../dist/componentes/button/api/index.html');
const paginaAcessibilidade = await ler('../dist/componentes/button/acessibilidade/index.html');
const manifesto = JSON.parse(await ler('../../../packages/components/dist/custom-elements.json'));
const botao = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-button');
// O Expressive Code parte o código em vários <span>: o texto contínuo vem de tirar as marcas sem trocar por espaço.
const texto = (html) => html.replace(/<[^>]+>/g, '').replace(/&#x3C;/g, '<').replace(/&#x26;/g, '&').replace(/&#39;/g, "'").replace(/&#x22;|&quot;/g, '"');
const tabela = (id) => paginaApi.slice(paginaApi.indexOf(`data-api="${id}"`), paginaApi.indexOf('</table>', paginaApi.indexOf(`data-api="${id}"`)));
const codigos = (html) => [...html.matchAll(/<code[^>]*>([^<]*)<\/code>/g)].map((m) => m[1]);

const SECOES = [[pagina, 'Visão geral'], [pagina, 'Anatomia'], [pagina, 'Uso'], [pagina, 'Especificações'], [paginaAcessibilidade, 'Acessibilidade'], [paginaApi, 'API de código'], [paginaExemplos, 'Exemplos']];

test('CT-22.01: a página pt-BR tem as seções do formato Material', () => {
  for (const [html, secao] of SECOES) assert.match(html, new RegExp(`<h2 id="[^"]*"[^>]*>${secao}</h2>`), `faltou a seção ${secao}`);
});

for (const idioma of ['en', 'es']) {
  test(`CT-22.01: a página existe em /${idioma}/`, async () => {
    await ler(`../dist/${idioma}/componentes/button/index.html`);
  });
}

test('CT-22.13: o lang do html da página pt-BR é pt-BR', () => {
  assert.match(pagina, /<html lang="pt-BR"/);
});

test('CT-22.02: a API é a do custom-elements.json, sem lista à mão', () => {
  const atributos = codigos(tabela('atributos'));
  const esperados = botao.attributes.flatMap((a) => [a.fieldName, a.name, a.type.text, a.default].map((v) => v.replace(/'/g, '&#39;')));
  assert.deepEqual(atributos.map((v) => v.replace(/'/g, '&#39;')), esperados);
  assert.deepEqual(codigos(tabela('partes')), botao.cssParts.map((p) => p.name));
  assert.deepEqual(codigos(tabela('css')), botao.cssProperties.flatMap((c) => [c.name, c.default]));
  assert.equal(botao.slots.length, 1);
  assert.match(tabela('slots'), /\(padrão\)/);
});

test('CT-22.02: a tabela não mostra membro privado nem interno', () => {
  assert.doesNotMatch(tabela('atributos'), /#[a-zA-Z]|formAssociated/);
});

test('CT-22.06: os exemplos têm as abas HTML, React e Angular com o código de cada uma', () => {
  assert.deepEqual([...paginaExemplos.matchAll(/role="tab" href="#tab-panel-\d+-\d+"[^>]*>(HTML|React|Angular)/g)].map((m) => m[1]), ['HTML', 'React', 'Angular']);
  const t = texto(paginaExemplos);
  assert.match(t, /<script type="module" src="https:\/\/cdn\.jsdelivr\.net\/npm\/@auronforge\/tangerine-components/);
  assert.match(t, /from '@auronforge\/tangerine-react'/);
  assert.match(t, /@Component\(/);
});

test('CT-22.06: o exemplo renderizado é o componente real, com o mesmo markup do trecho HTML', () => {
  assert.match(paginaExemplos, /<div class="tg-exemplo-vivo not-content"[^>]*><tg-button color="primary" variant="filled" label="Salvar"><\/tg-button>\s*<\/div>/);
  assert.match(paginaExemplos, /<script type="module" src="\/exemplos\/tangerine\.js">/);
});

test('CT-22.09: o exemplo Angular usa CUSTOM_ELEMENTS_SCHEMA e não cita ControlValueAccessor', () => {
  assert.match(paginaExemplos, /CUSTOM_ELEMENTS_SCHEMA/);
  assert.doesNotMatch(paginaExemplos, /ControlValueAccessor/);
});

test('CT-22.03/08/11: o link do playground abre em nova aba, tem nome acessível e não há iframe', () => {
  const link = paginaExemplos.match(/<a class="tg-playground-link"[^>]*>/)?.[0] ?? '';
  assert.match(link, /target="_blank"/);
  assert.match(link, /rel="noopener"/);
  assert.match(link, /aria-label="Abrir no playground \(abre em nova aba\)"/);
  assert.match(link, /globals=locale:pt;theme:a;mode:light/);
  assert.doesNotMatch(paginaExemplos, /<iframe/);
});

test('contrato do playground: a docs usa os globais do pacote compartilhado com o Storybook (DA-44)', async () => {
  const { LOCALES, MODOS, TEMAS } = await import('../src/playground.ts');
  assert.deepEqual([...LOCALES], [...GLOBAIS.locale.valores]);
  assert.deepEqual([...TEMAS], [...GLOBAIS.theme.valores]);
  assert.deepEqual([...MODOS], [...GLOBAIS.mode.valores]);
});

test('o link do playground usa o id da story do contrato (o Storybook confere que ele existe no index.json)', async () => {
  assert.equal(paginaExemplos.match(/data-story="([^"]+)"/)[1], idDaStory('button-playground'));
});

test('CT-22.10: a limitação de formulário está documentada (name/value fora do FormData, sem event.submitter)', () => {
  const t = texto(paginaExemplos);
  assert.match(t, /não envia `?name`? nem `?value`?|não envia\s+name\s+nem\s+value/);
  assert.match(t, /event\.submitter/);
});

test('T6: a página não tem changelog escrito à mão', () => {
  assert.doesNotMatch(pagina, /<h2[^>]*>Changelog<\/h2>/);
});

test('a figura da anatomia existe no site e tem texto alternativo (aprovada pela Product Designer)', async () => {
  assert.match(pagina, /<img[^>]*src="\/componentes\/button\/anatomia\.png"[^>]*alt="Anatomia do botão: 1, rótulo; 2, área preenchida do container;/);
  await ler('../dist/componentes/button/anatomia.png');
});

test('CT-22.04: o catálogo en/es cobre toda propriedade, slot, part e variável CSS do manifesto', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const itens = [...botao.attributes.map((a) => a.fieldName), 'slot', ...botao.cssParts.map((p) => `part:${p.name}`), ...botao.cssProperties.map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-button'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('CT-22.04: o link e as tabelas da API ficam no idioma da página (rótulos pt, en, es)', async () => {
  const { ROTULOS, ROTULOS_DO_LINK } = await import('../src/api-textos.ts');
  for (const idioma of ['pt', 'en', 'es']) {
    assert.deepEqual(Object.keys(ROTULOS[idioma]).sort(), Object.keys(ROTULOS.pt).sort());
    assert.ok(ROTULOS_DO_LINK[idioma].nome.length > 0);
  }
  assert.equal(ROTULOS.es.slots, 'Slots');
});

test('o texto alternativo da figura na página é o do catálogo (pt)', async () => {
  const { ALT_ANATOMIA_BUTTON } = await import('../src/api-textos.ts');
  assert.ok(pagina.includes(`alt="${ALT_ANATOMIA_BUTTON.pt}"`));
});

// Ajustes dos gates do PR #46 (HIST-22): Product Designer, Acessibilidade e QA.
const IDIOMAS = [
  ['pt', 'componentes/button', 'abre em nova aba'],
  ['en', 'en/componentes/button', 'opens in a new tab'],
  ['es', 'es/componentes/button', 'se abre en una pestaña nueva'],
];
for (const [idioma, caminho, aviso] of IDIOMAS) {
  test(`PD/A11y (${idioma}): exemplos ao vivo, grades de estados, aviso de nova aba, tabelas focáveis e padrão APG`, async () => {
    // As quatro abas juntas: a contagem de exemplos, grades, tabelas e links vale para a página inteira do Button.
    const html = (await Promise.all(['', 'exemplos/', 'api/', 'acessibilidade/'].map((aba) => ler(`../dist/${caminho}/${aba}index.html`)))).join('\n');
    const contagem = (re) => (html.match(re) ?? []).length;
    // Variantes lado a lado, tamanhos com o mesmo rótulo e o par fazer/evitar renderizados com o componente.
    assert.equal(contagem(/<tg-button (?:color="[a-z]+" )?variant="(filled|outlined|text)" label="[^"]+"/g), 15, 'tipos (3), matriz de cor e tipo (9), par fazer/evitar (2) e o exemplo das abas (1)');
    assert.equal(contagem(/<tg-button color="(primary|secondary|tertiary)" label="[^"]+"/g), 3, 'as três cores');
    // As nove combinações de cor e tipo aparecem, cada uma uma vez, na matriz (HIST-36).
    for (const cor of ['primary', 'secondary', 'tertiary']) {
      for (const tipo of ['filled', 'outlined', 'text']) {
        assert.ok(contagem(new RegExp(`<tg-button color="${cor}" variant="${tipo}"`, 'g')) >= 1, `falta ${cor} ${tipo} na página`);
      }
    }
    assert.equal(contagem(/<tg-button size="(sm|md|lg)" label="[^"]+"/g), 3, 'tamanhos');
    assert.match(html, /<div class="tg-exemplo-vivo tg-exemplo-fileira" role="group" aria-label="[^"]+"/);
    // Grades de estados com texto alternativo.
    for (const arquivo of ['grade-primaria-claro', 'grade-primaria-escuro', 'grade-secundaria-claro', 'grade-secundaria-escuro', 'grade-terciaria-claro', 'grade-terciaria-escuro', 'grade-tema-b-primaria-claro', 'grade-tema-b-primaria-escuro', 'grade-tema-b-secundaria-claro', 'grade-tema-b-secundaria-escuro', 'grade-tema-b-terciaria-claro', 'grade-tema-b-terciaria-escuro']) {
      assert.match(html, new RegExp(`<img[^>]*src="/componentes/button/${arquivo}\\.png"[^>]*alt="[^"]{40,}"`));
    }
    // O aviso de nova aba está no texto visível do link.
    assert.match(html, new RegExp(`<a class="tg-playground-link"[^>]*>[^<]*\\(${aviso}\\)</a>`));
    // As quatro tabelas da API rolam em um contêiner focável e com nome (axe scrollable-region-focusable).
    const tabelas = [...html.matchAll(/<div class="tg-rolagem" role="region" tabindex="0" aria-label="([^"]+)">\s*<table[^>]*data-api="([^"]+)"/g)];
    assert.deepEqual(tabelas.map((m) => m[2]), ['atributos', 'slots', 'partes', 'css']);
    for (const [, nome] of tabelas) assert.ok(nome.length > 0);
    // As grades de estados também rolam (celular), com nome.
    assert.equal(contagem(/<div class="tg-rolagem" role="region" tabindex="0" aria-label="[^"]+">\s*<img src="\/componentes\/button\/grade-/g), 12);
    // Acessibilidade: padrão APG de botão e a tecla Tab.
    assert.match(html, /href="https:\/\/www\.w3\.org\/WAI\/ARIA\/apg\/patterns\/button\/"/);
    assert.match(texto(html), /Tab/);
  });
}

test('PD: as grades de estados existem em public e a página tem a mesma figura nos três idiomas', async () => {
  for (const arquivo of ['grade-primaria-claro', 'grade-primaria-escuro', 'grade-secundaria-claro', 'grade-secundaria-escuro', 'grade-terciaria-claro', 'grade-terciaria-escuro', 'grade-tema-b-primaria-claro', 'grade-tema-b-primaria-escuro', 'grade-tema-b-secundaria-claro', 'grade-tema-b-secundaria-escuro', 'grade-tema-b-terciaria-claro', 'grade-tema-b-terciaria-escuro']) await ler(`../dist/componentes/button/${arquivo}.png`);
});

test('a figura da anatomia tem uma versão por idioma: "Rótulo" em pt, "Label" em en e "Etiqueta" em es (Product Designer, UX Writer)', async () => {
  const en = await ler('../dist/en/componentes/button/index.html');
  assert.match(en, /<img[^>]*src="\/componentes\/button\/anatomia-en\.png"/);
  const es = await ler('../dist/es/componentes/button/index.html');
  assert.match(es, /<img[^>]*src="\/componentes\/button\/anatomia-es\.png"/);
  const pt = await ler('../dist/componentes/button/index.html');
  assert.match(pt, /<img[^>]*src="\/componentes\/button\/anatomia\.png"/);
  for (const arquivo of ['anatomia', 'anatomia-en', 'anatomia-es']) await ler(`../dist/componentes/button/${arquivo}.png`);
});

test('HIST-31: o catálogo en/es cobre toda propriedade, part e variável CSS do tg-icon-button', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const icone = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-icon-button');
  const itens = [...icone.attributes.map((a) => a.fieldName), ...icone.cssParts.map((p) => `part:${p.name}`), ...icone.cssProperties.map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-icon-button'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('HIST-32: o catálogo en/es cobre toda propriedade, part e variável CSS do tg-text-input', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const campo = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-text-input');
  const itens = [...campo.attributes.map((a) => a.fieldName), ...campo.cssParts.map((p) => `part:${p.name}`), ...campo.cssProperties.map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-text-input'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('HIST-33: o catálogo en/es cobre toda propriedade, part e variável CSS do tg-checkbox', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const caixa = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-checkbox');
  const itens = [...caixa.attributes.map((a) => a.fieldName), ...caixa.cssParts.map((p) => `part:${p.name}`), ...caixa.cssProperties.map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-checkbox'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('HIST-35: o catálogo en/es cobre toda propriedade e part do tg-switch', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const interruptor = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-switch');
  const itens = [...interruptor.attributes.map((a) => a.fieldName), ...interruptor.cssParts.map((p) => `part:${p.name}`), ...(interruptor.cssProperties ?? []).map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-switch'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('HIST-34: o catálogo en/es cobre toda propriedade e part do tg-radio-group e do tg-radio', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  for (const tag of ['tg-radio-group', 'tg-radio']) {
    const el = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === tag);
    const itens = [...el.attributes.map((a) => a.fieldName), ...el.cssParts.map((p) => `part:${p.name}`), ...(el.cssProperties ?? []).map((c) => c.name)];
    for (const idioma of ['en', 'es']) {
      assert.deepEqual(Object.keys(DESCRICOES[tag][idioma]).sort(), [...itens].sort(), `${tag}: catálogo ${idioma} fora do manifesto`);
    }
  }
});

test('HIST-39: o catálogo en/es cobre toda propriedade, part e variável CSS do tg-chip', async () => {
  const { DESCRICOES } = await import('../src/api-textos.ts');
  const chip = manifesto.modules.flatMap((m) => m.declarations ?? []).find((d) => d.tagName === 'tg-chip');
  const itens = [...chip.attributes.map((a) => a.fieldName), ...chip.cssParts.map((p) => `part:${p.name}`), ...(chip.cssProperties ?? []).map((c) => c.name)];
  for (const idioma of ['en', 'es']) {
    assert.deepEqual(Object.keys(DESCRICOES['tg-chip'][idioma]).sort(), [...itens].sort(), `catálogo ${idioma} fora do manifesto`);
  }
});

test('QA (#93): o exemplo do Button traz o rótulo no idioma da página, no componente ao vivo e nos três códigos', async () => {
  for (const [caminho, rotulo, ausente] of [['componentes/button', 'Salvar', null], ['en/componentes/button', 'Save', 'Salvar'], ['es/componentes/button', 'Guardar', 'Salvar']]) {
    const html = await ler(`../dist/${caminho}/exemplos/index.html`);
    assert.match(html, new RegExp(`<div class="tg-exemplo-vivo not-content"[^>]*><tg-button color="primary" variant="filled" label="${rotulo}">`), `${caminho}: exemplo ao vivo`);
    assert.equal(html.includes(`label="${rotulo}"`), true);
    assert.equal((html.match(new RegExp(rotulo, 'g')) ?? []).length >= 4, true, `${caminho}: o rótulo aparece no vivo e nos três códigos`);
    if (ausente) assert.equal(html.includes(ausente), false, `${caminho}: sobrou "${ausente}"`);
  }
});
