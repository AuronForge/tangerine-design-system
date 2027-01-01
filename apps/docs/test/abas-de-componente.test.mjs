// HIST-45 (PR A): página de componente em quatro abas (DA-51). Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { ABAS, COM_ABAS, abaDaRota, rotaDaAba } from '../src/lib/abas.mjs';
import { COMPONENTES } from '../src/lib/componentes.mjs';

const dist = (caminho) => fileURLToPath(new URL(`../dist${caminho}`, import.meta.url));
const conteudo = (caminho) => fileURLToPath(new URL(`../src/content/docs${caminho}`, import.meta.url));
const lerHtml = (rota) => readFile(dist(`${rota}index.html`), 'utf8');
const PREFIXOS = { pt: '', en: '/en', es: '/es' };
const ROTULOS = {
  pt: { nav: 'Abas do componente', visao: 'Visão geral', exemplos: 'Exemplos', api: 'API', acessibilidade: 'Acessibilidade', exemplo: 'Exemplo' },
  en: { nav: 'Component tabs', visao: 'Overview', exemplos: 'Examples', api: 'API', acessibilidade: 'Accessibility', exemplo: 'Example' },
  es: { nav: 'Pestañas del componente', visao: 'Resumen', exemplos: 'Ejemplos', api: 'API', acessibilidade: 'Accesibilidad', exemplo: 'Ejemplo' },
};
// Títulos de nível 2 das páginas de antes da divisão, por componente e idioma (escritos uma vez, da develop de 29/12): nenhum pode se perder nas abas.
const TITULOS = {
  'checkbox-group': {
    pt: ['Visão geral', 'Uso', 'Teclado', 'Eventos', 'Exemplo', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Keyboard', 'Events', 'Example', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Descripción general', 'Uso', 'Teclado', 'Eventos', 'Ejemplo', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  container: {
    pt: ['Visão geral', 'Uso', 'Fazer e evitar', 'Exemplo', 'API de código', 'Acessibilidade'],
    en: ['Overview', 'Usage', 'Do and don’t', 'Example', 'Code API', 'Accessibility'],
    es: ['Descripción general', 'Uso', 'Qué hacer y qué evitar', 'Ejemplo', 'API de código', 'Accesibilidad'],
  },
  grid: {
    pt: ['Visão geral', 'Uso', 'Telas menores', 'Fazer e evitar', 'Exemplo', 'API de código: tg-grid', 'API de código: tg-grid-item', 'Acessibilidade'],
    en: ['Overview', 'Usage', 'Smaller screens', 'Do and don’t', 'Example', 'Code API: tg-grid', 'Code API: tg-grid-item', 'Accessibility'],
    es: ['Descripción general', 'Uso', 'Pantallas más pequeñas', 'Qué hacer y qué evitar', 'Ejemplo', 'API de código: tg-grid', 'API de código: tg-grid-item', 'Accesibilidad'],
  },
  stack: {
    pt: ['Visão geral', 'Uso', 'Fazer e evitar', 'Exemplo', 'API de código', 'Acessibilidade'],
    en: ['Overview', 'Usage', 'Do and don’t', 'Example', 'Code API', 'Accessibility'],
    es: ['Descripción general', 'Uso', 'Qué hacer y qué evitar', 'Ejemplo', 'API de código', 'Accesibilidad'],
  },
  box: {
    pt: ['Visão geral', 'Uso', 'Box ou Surface', 'Fazer e evitar', 'Exemplo', 'API de código', 'Acessibilidade'],
    en: ['Overview', 'Usage', 'Box or Surface', 'Do and don’t', 'Example', 'Code API', 'Accessibility'],
    es: ['Descripción general', 'Uso', 'Box o Surface', 'Qué hacer y qué evitar', 'Ejemplo', 'API de código', 'Accesibilidad'],
  },
  surface: {
    pt: ['Visão geral', 'Uso', 'Box ou Surface', 'Fazer e evitar', 'Exemplo', 'API de código', 'Acessibilidade'],
    en: ['Overview', 'Usage', 'Box or Surface', 'Do and don’t', 'Example', 'Code API', 'Accessibility'],
    es: ['Descripción general', 'Uso', 'Box o Surface', 'Qué hacer y qué evitar', 'Ejemplo', 'API de código', 'Accesibilidad'],
  },
  button: {
    pt: ['Visão geral', 'Anatomia', 'Uso', 'Especificações', 'Acessibilidade', 'API de código', 'Exemplos'],
    en: ['Overview', 'Anatomy', 'Usage', 'Specifications', 'Accessibility', 'Code API', 'Examples'],
    es: ['Descripción general', 'Anatomía', 'Uso', 'Especificaciones', 'Accesibilidad', 'API de código', 'Ejemplos'],
  },
  text: {
    pt: ['Visão geral', 'Fazer', 'Evitar', 'Exemplo', 'API de código'],
    en: ['Overview', 'Do', 'Don’t', 'Example', 'Code API'],
    es: ['Descripción general', 'Hacer', 'Evitar', 'Ejemplo', 'API de código'],
  },
  'icon-button': {
    pt: ['Visão geral', 'Uso', 'Exemplo', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Example', 'Accessibility', 'Code API'],
    es: ['Descripción general', 'Uso', 'Ejemplo', 'Accesibilidad', 'API de código'],
  },
  'text-input': {
    pt: ['Visão geral', 'Uso', 'Formulário e validação', 'Eventos', 'HTML', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Form and validation', 'Events', 'HTML', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Formulario y validación', 'Eventos', 'HTML', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  'password-input': {
    pt: ['Visão geral', 'Uso', 'Formulário e segurança', 'Eventos', 'Exemplo', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Form and security', 'Events', 'Example', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Formulario y seguridad', 'Eventos', 'Ejemplo', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  checkbox: {
    pt: ['Visão geral', 'Uso', 'Formulário e validação', 'Eventos', 'HTML', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Form and validation', 'Events', 'HTML', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Formulario y validación', 'Eventos', 'HTML', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  switch: {
    pt: ['Visão geral', 'Uso', 'Formulário', 'Eventos', 'HTML', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Form', 'Events', 'HTML', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Formulario', 'Eventos', 'HTML', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  'radio-group': {
    pt: ['Visão geral', 'Uso', 'Teclado', 'Eventos', 'HTML', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Keyboard', 'Events', 'HTML', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Teclado', 'Eventos', 'HTML', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  heading: {
    pt: ['Visão geral', 'Uso', 'Níveis e tamanhos padrão', 'Acessibilidade', 'Exemplo', 'API de código'],
    en: ['Overview', 'Use', 'Default levels and sizes', 'Accessibility', 'Example', 'Code API'],
    es: ['Descripción general', 'Uso', 'Niveles y tamaños predeterminados', 'Accesibilidad', 'Ejemplo', 'API de código'],
  },
  link: {
    pt: ['Visão geral', 'Fazer', 'Evitar', 'Exemplo', 'Links para destinos aceitos', 'Em aplicações com roteador', 'API de código'],
    en: ['Overview', 'Do', 'Don’t', 'Example', 'Accepted link destinations', 'In router-based applications', 'Code API'],
    es: ['Descripción general', 'Hacer', 'Evitar', 'Ejemplo', 'Destinos de enlace aceptados', 'En aplicaciones con enrutador', 'API de código'],
  },
  chip: {
    pt: ['Visão geral', 'Uso', 'Eventos', 'Foco depois de remover', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'Events', 'Focus after removing', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Visión general', 'Uso', 'Eventos', 'Foco después de quitar', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
  badge: {
    pt: ['Visão geral', 'Uso', 'Quando usar Badge ou Chip', 'Fazer e evitar', 'React', 'Angular', 'Acessibilidade', 'API de código'],
    en: ['Overview', 'Usage', 'When to use Badge or Chip', 'Do and don’t', 'React', 'Angular', 'Accessibility', 'Code API'],
    es: ['Resumen', 'Uso', 'Cuándo usar Badge o Chip', 'Qué hacer y qué evitar', 'React', 'Angular', 'Accesibilidad', 'API de código'],
  },
};
// O "Nesta página" do índice (Starlight) também é um h2: sai da conta.
const h2 = (html) => [...html.matchAll(/<h2 id="[^"]*"[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1].replace(/&#(?:39|x27);/g, "'")).filter((t) => !/^(Nesta página|On this page|En esta página)$/.test(t));

test('HIST-45: abaDaRota reconhece as rotas das abas nos três idiomas e ignora as outras', () => {
  assert.deepEqual(abaDaRota('/componentes/button/'), { slug: 'button', aba: 'visao' });
  assert.deepEqual(abaDaRota('/en/componentes/button/api/'), { slug: 'button', aba: 'api' });
  assert.deepEqual(abaDaRota('/es/componentes/text/acessibilidade/'), { slug: 'text', aba: 'acessibilidade' });
  assert.equal(abaDaRota('/componentes/button/anatomia.png'), null);
  assert.equal(abaDaRota('/componentes/button/outra/'), null);
  assert.equal(abaDaRota('/componentes/progress/'), null, 'componente sem as abas ainda');
  assert.equal(abaDaRota('/componentes/'), null);
  assert.equal(rotaDaAba('/en', 'button', 'visao'), '/en/componentes/button/');
  assert.equal(rotaDaAba('', 'button', 'exemplos'), '/componentes/button/exemplos/');
});

test('HIST-45 (CA 9): todo componente com abas no registro tem as quatro páginas em cada idioma, e nenhum tem só parte delas', async () => {
  assert.ok(COM_ABAS().length >= 2);
  for (const c of COMPONENTES) {
    for (const prefixo of Object.values(PREFIXOS)) {
      const pasta = `${prefixo}/componentes/${c.slug}`;
      let abasEmDisco = [];
      try {
        abasEmDisco = (await readdir(conteudo(pasta))).map((f) => f.replace(/\.mdx$/, ''));
      } catch {}
      if (c.abas) {
        for (const aba of ABAS.filter((a) => a !== 'visao')) assert.ok(abasEmDisco.includes(aba), `${pasta}/${aba}.mdx não existe`);
        await readFile(conteudo(`${pasta}.mdx`));
      } else {
        assert.deepEqual(abasEmDisco, [], `${pasta} tem abas mas o registro não marca abas: true`);
      }
    }
  }
});

for (const slug of COM_ABAS()) {
  for (const [idioma, prefixo] of Object.entries(PREFIXOS)) {
    const t = ROTULOS[idioma];
    test(`HIST-45 (CA 1, 7, 8): ${slug} em ${idioma}: as quatro rotas existem e o <nav> marca a aba aberta com aria-current, sem role="tab"`, async () => {
      for (const aba of ABAS) {
        const html = await lerHtml(rotaDaAba(prefixo, slug, aba));
        const nav = new RegExp(`<nav class="tg-abas" aria-label="${t.nav}">([\\s\\S]*?)</nav>`).exec(html)?.[1] ?? '';
        const links = [...nav.matchAll(/<a href="([^"]+)"( aria-current="page")?>([^<]+)<\/a>/g)];
        assert.deepEqual(links.map((l) => [l[1], l[3]]), ABAS.map((a) => [rotaDaAba(prefixo, slug, a), t[a]]), `${slug} ${idioma} ${aba}`);
        assert.deepEqual(links.filter((l) => l[2]).map((l) => l[3]), [t[aba]]);
        assert.ok(!/role="tab"/.test(nav) && !/role="tablist"/.test(nav));
      }
    });

    test(`HIST-45 (CA 2): ${slug} em ${idioma}: nenhum título da página antiga se perdeu nas abas, e cada um aparece uma vez`, async () => {
      const achados = [];
      for (const aba of ABAS) achados.push(...h2(await lerHtml(rotaDaAba(prefixo, slug, aba))));
      const esperados = [...TITULOS[slug][idioma]];
      // Text e Link não tinham seção de acessibilidade: a aba nova traz o título dela.
      if (slug === 'text' || slug === 'link') esperados.push(t.acessibilidade);
      // A aba Exemplos ganhou o exemplo real (CA 3) sob o título de exemplo, onde a página antiga não tinha um.
      if (!esperados.some((x) => /^(Exemplo|Example|Ejemplo)$/.test(x)) && slug !== 'button' && slug !== 'text') esperados.push(t.exemplo);
      assert.deepEqual([...achados].sort(), esperados.sort());
    });

    test(`HIST-45: ${slug} em ${idioma}: o menu lateral marca o componente em qualquer aba, e o <title> distingue a aba`, async () => {
      for (const aba of ABAS) {
        const html = await lerHtml(rotaDaAba(prefixo, slug, aba));
        const atual = [...html.matchAll(/<a href="([^"]+)" aria-current="page"[^>]*>/g)].map((m) => m[1]);
        assert.ok(atual.includes(rotaDaAba(prefixo, slug, 'visao')), `${slug} ${idioma} ${aba}: o menu não marca o componente (${atual})`);
        const titulo = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
        if (aba === 'visao') assert.ok(!titulo.includes(','), titulo);
        else assert.ok(titulo.includes(`, ${t[aba]}`), `${aba}: ${titulo}`);
      }
    });

    test(`HIST-45 (CA 8): ${slug} em ${idioma}: o seletor de idioma leva à mesma aba no outro idioma`, async () => {
      const html = await lerHtml(rotaDaAba(prefixo, slug, 'api'));
      const opcoes = [...html.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
      for (const outro of Object.values(PREFIXOS)) assert.ok(opcoes.some((o) => o.endsWith(rotaDaAba(outro, slug, 'api'))), `falta a aba API em ${outro || 'pt'}: ${opcoes}`);
    });
  }
}

test('HIST-45 (CA 3): a aba Exemplos do Button tem código em HTML, React e Angular e o link do playground em nova aba', async () => {
  const html = await lerHtml('/componentes/button/exemplos/');
  assert.deepEqual([...html.matchAll(/role="tab" href="#tab-panel-\d+-\d+"[^>]*>(HTML|React|Angular)/g)].map((m) => m[1]), ['HTML', 'React', 'Angular']);
  assert.match(html, /<a class="tg-playground-link"[^>]*target="_blank"/);
});

test('HIST-45 (CA 4): a aba API tem as tabelas geradas do manifesto e a Visão geral não repete a API', async () => {
  const api = await lerHtml('/componentes/button/api/');
  assert.deepEqual([...api.matchAll(/data-api="([^"]+)"/g)].map((m) => m[1]), ['atributos', 'slots', 'partes', 'css']);
  assert.ok(!(await lerHtml('/componentes/button/')).includes('data-api='));
});

// Navegador: axe nas quatro abas, claro e escuro, em tela larga e estreita.
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
let navegador;
let servidor;
let origem;
before(async () => {
  const raiz = fileURLToPath(new URL('../dist', import.meta.url));
  servidor = createServer(async (req, res) => {
    const alvo = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      const arq = join(raiz, alvo.endsWith('/') ? `${alvo}index.html` : alvo);
      const corpo = await readFile(arq);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(arq)] ?? 'application/octet-stream' }).end(corpo);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  origem = `http://localhost:${servidor.address().port}`;
  navegador = await chromium.launch(process.env['TG_CHROMIUM'] ? { executablePath: process.env['TG_CHROMIUM'] } : {});
});
after(async () => {
  await navegador?.close();
  servidor?.close();
});

for (const slug of COM_ABAS()) {
  for (const [idioma, prefixo] of Object.entries(PREFIXOS)) {
    for (const modo of ['light', 'dark']) {
      for (const largura of [1280, 420]) {
        test(`HIST-45 (axe): as quatro abas de ${slug} em ${idioma} passam no axe, modo ${modo}, ${largura} px`, async () => {
          const contexto = await navegador.newContext({ viewport: { width: largura, height: 900 }, colorScheme: modo });
          for (const aba of ABAS) {
            const pagina = await contexto.newPage();
            await pagina.goto(`${origem}${rotaDaAba(prefixo, slug, aba)}`);
            await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; }, modo);
            await pagina.addScriptTag({ content: axe });
            const achados = await pagina.evaluate(async () => (await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
            assert.deepEqual(achados, [], aba);
            await pagina.close();
          }
          await contexto.close();
        });
      }
    }
  }
}

test('HIST-45 (CA 7): as abas são links com foco visível e o teclado percorre as quatro na ordem', async () => {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}/componentes/button/`);
  await pagina.locator('.tg-abas a').first().focus();
  const ordem = [];
  for (let i = 0; i < 4; i += 1) {
    ordem.push(await pagina.evaluate(() => document.activeElement?.textContent));
    assert.equal(await pagina.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid');
    await pagina.keyboard.press('Tab');
  }
  assert.deepEqual(ordem, ['Visão geral', 'Exemplos', 'API', 'Acessibilidade']);
  await contexto.close();
});

test('HIST-45 (PD): na aba API, em tela larga a tabela cabe sem rolar, e quando rola a região mostra a sombra de rolagem', async () => {
  for (const [idioma, prefixo] of Object.entries(PREFIXOS)) {
    const larga = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
    const pagina = await larga.newPage();
    await pagina.goto(`${origem}${rotaDaAba(prefixo, 'button', 'api')}`);
    const estouros = await pagina.locator('.tg-rolagem').evaluateAll((rs) => rs.map((r) => r.scrollWidth - r.clientWidth));
    assert.ok(estouros.length >= 4 && estouros.every((e) => e <= 1), `${idioma}: tabela corta a coluna em 1280 px (${estouros})`);
    const quebrados = await pagina.locator('table.tg-api td:first-child code').evaluateAll((cs) => cs.filter((c) => c.getClientRects().length > 1).map((c) => c.textContent));
    assert.deepEqual(quebrados, [], `${idioma}: nome quebrado em duas linhas em 1280 px`);
    await larga.close();
    const estreita = await navegador.newContext({ viewport: { width: 420, height: 900 } });
    const pagina2 = await estreita.newPage();
    await pagina2.goto(`${origem}${rotaDaAba(prefixo, 'button', 'api')}`);
    const fundo = await pagina2.locator('.tg-rolagem').first().evaluate((r) => getComputedStyle(r).backgroundImage);
    assert.ok(fundo.includes('radial-gradient'), `${idioma}: sem sombra de rolagem (${fundo})`);
    await estreita.close();
  }
});

test('HIST-45 (QA, CA 3): a aba Exemplos do Text tem o componente real, HTML, React, Angular e o link do playground, nos três idiomas', async () => {
  for (const [idioma, prefixo] of Object.entries(PREFIXOS)) {
    const html = await lerHtml(rotaDaAba(prefixo, 'text', 'exemplos'));
    assert.match(html, /<div class="tg-exemplo-vivo not-content"[^>]*data-exemplo="text"[^>]*><tg-text size="lg" weight="semibold">Tangerine<\/tg-text>/, `${idioma}: sem o exemplo real`);
    for (const aba of ['HTML', 'React', 'Angular']) assert.ok(html.includes(`>${aba}</a>`) || html.includes(`>${aba}<`), `${idioma}: sem a aba ${aba}`);
    assert.match(html, /TgText/, `${idioma}: sem o código React`);
    assert.match(html, /tangerine-components\/text\.js/, `${idioma}: sem o código Angular`);
    assert.match(html, /data-story="components-text--playground"/, `${idioma}: sem o link do playground`);
  }
});

// Exemplos reais da aba Exemplos de cada componente (CA 3): o componente renderizado, o trio HTML, React e Angular e o link do playground.
const EXEMPLOS_REAIS = {
  'icon-button': { tag: 'tg-icon-button', react: 'TgIconButton', modulo: 'icon-button' },
  'text-input': { tag: 'tg-text-input', react: 'TgTextInput', modulo: 'text-input' },
  'password-input': { tag: 'tg-password-input', react: 'TgPasswordInput', modulo: 'password-input' },
  checkbox: { tag: 'tg-checkbox', react: 'TgCheckbox', modulo: 'checkbox' },
  switch: { tag: 'tg-switch', react: 'TgSwitch', modulo: 'switch' },
  'radio-group': { tag: 'tg-radio-group', react: 'TgRadioGroup', modulo: 'radio-group' },
  heading: { tag: 'tg-heading', react: 'TgHeading', modulo: 'heading' },
  link: { tag: 'tg-link', react: 'TgLink', modulo: 'link' },
  chip: { tag: 'tg-chip', react: 'TgChip', modulo: 'chip' },
  badge: { tag: 'tg-badge', react: 'TgBadge', modulo: 'badge' },
};
for (const [slug, e] of Object.entries(EXEMPLOS_REAIS)) {
  for (const [idioma, prefixo] of Object.entries(PREFIXOS)) {
    test(`HIST-45 (CA 3): a aba Exemplos de ${slug} em ${idioma} tem o componente real, HTML, React, Angular e o link do playground`, async () => {
      const html = await lerHtml(rotaDaAba(prefixo, slug, 'exemplos'));
      assert.match(html, new RegExp(`<div class="tg-exemplo-vivo not-content"[^>]*data-exemplo="${slug}"[^>]*><${e.tag}[ >]`), 'sem o exemplo real');
      for (const aba of ['HTML', 'React', 'Angular']) assert.ok(html.includes(`>${aba}</a>`) || html.includes(`>${aba}<`), `sem a aba ${aba}`);
      assert.ok(html.includes(e.react), 'sem o código React');
      assert.match(html, new RegExp(`tangerine-components/${e.modulo}\\.js`), 'sem o código Angular');
      assert.match(html, new RegExp(`data-story="components-${slug}--playground"`), 'sem o link do playground');
      // O texto do exemplo vem no idioma da página (o arquivo-fonte é em português).
      const vivo = /<div class="tg-exemplo-vivo not-content"[\s\S]*?<\/div>/.exec(html)?.[0] ?? '';
      const PORTUGUES = { en: /Fechar|Nome|Receber novidades|Avisos|Plano|Básico|Empresa|Título da seção|Licenças|Filtro|mensagens não lidas/, es: /Fechar|Nome|Receber novidades|Plano|Título da seção|Licenças|mensagens não lidas/ };
      if (idioma !== 'pt') assert.ok(!PORTUGUES[idioma].test(vivo), `texto em português no exemplo: ${vivo}`);
    });
  }
}

test('HIST-45 (PD): o foco do link "Abrir no playground" usa o token de foco, como as abas (laranja no escuro)', async () => {
  const css = await readFile(fileURLToPath(new URL('../src/styles/docs.css', import.meta.url)), 'utf8');
  assert.match(css, /\.tg-playground-link:focus-visible \{ outline: 2px solid var\(--tg-color-focus-ring\)/);
  const contexto = await navegador.newContext({ colorScheme: 'dark' });
  const pagina = await contexto.newPage();
  await pagina.goto(`${origem}/componentes/checkbox/exemplos/`);
  await pagina.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await pagina.locator('a.tg-playground-link').first().focus();
  await pagina.keyboard.press('Shift+Tab');
  await pagina.keyboard.press('Tab');
  const [ativo, anel] = await pagina.evaluate(() => [document.activeElement?.className, [getComputedStyle(document.activeElement).outlineColor, getComputedStyle(document.documentElement).getPropertyValue('--tg-color-focus-ring').trim()]]);
  assert.equal(ativo, 'tg-playground-link');
  assert.notEqual(anel[0], 'rgb(255, 255, 255)');
  assert.ok(anel[1].length > 0);
  await contexto.close();
});
