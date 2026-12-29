// HIST-43: seções, páginas de entrada, registro de componentes e menu lateral por seção. Depende do `build` do docs (lê o `dist`).
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { COMPONENTES, ESTADOS, GRUPOS } from '../src/lib/componentes.mjs';
import { PAGINAS_DA_SECAO, SECOES, rotaDaSecao, secaoDaRota } from '../src/lib/secoes.mjs';

const caminho = (p) => fileURLToPath(new URL(p, import.meta.url));
const ler = (rota) => readFile(caminho(`../dist${rota}index.html`), 'utf8');
const existe = (p) => access(p).then(() => true, () => false);
const IDIOMAS = ['pt', 'en', 'es'];
const PREFIXO = { pt: '', en: '/en', es: '/es' };
const PASTA = { pt: '', en: 'en/', es: 'es/' };
const hrefs = (html) => [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
const lateral = (html) => html.match(/<nav class="sidebar[\s\S]*?<\/nav>/)?.[0] ?? '';

test('CA 5 e P2: todo componente publicado está no registro, e toda entrada tem a página nos três idiomas', async () => {
  const manifesto = JSON.parse(await readFile(caminho('../../../packages/components/dist/custom-elements.json'), 'utf8'));
  const publicados = manifesto.modules.flatMap((m) => m.declarations ?? []).flatMap((d) => (d.tagName ? [d.tagName] : []));
  const registrados = COMPONENTES.flatMap((c) => c.tags);
  assert.deepEqual(publicados.filter((t) => !registrados.includes(t)), [], 'componente publicado sem entrada em src/lib/componentes.mjs');
  assert.deepEqual(registrados.filter((t) => !publicados.includes(t)), [], 'entrada do registro com tag que não existe no custom-elements.json');
  assert.equal(new Set(COMPONENTES.map((c) => c.slug)).size, COMPONENTES.length, 'slug repetido no registro');
  for (const c of COMPONENTES) {
    assert.ok(c.grupo in GRUPOS, `${c.slug}: grupo desconhecido`);
    assert.ok(c.estado in ESTADOS, `${c.slug}: estado desconhecido`);
    for (const idioma of IDIOMAS) {
      assert.ok(c[idioma].nome && c[idioma].descricao, `${c.slug}: faltam nome ou descrição em ${idioma}`);
      assert.ok(await existe(caminho(`../src/content/docs/${PASTA[idioma]}componentes/${c.slug}.mdx`)), `${c.slug}: sem página em ${idioma}`);
    }
  }
  assert.deepEqual(COMPONENTES.filter((c) => c.destaque).map((c) => c.slug).sort(), ['button', 'icon-button', 'link', 'text-input']);
});

test('toda página de componente, guia e fundamento está no registro ou na lista da seção', async () => {
  for (const idioma of IDIOMAS) {
    const raiz = caminho(`../src/content/docs/${PASTA[idioma]}`);
    const slugs = async (pasta) => (await readdir(`${raiz}${pasta}`)).filter((f) => f.endsWith('.mdx') && f !== 'index.mdx').map((f) => `${pasta}/${f.slice(0, -4)}`);
    assert.deepEqual((await slugs('componentes')).sort(), COMPONENTES.map((c) => `componentes/${c.slug}`).sort(), `componentes em ${idioma}`);
    const guias = (await slugs('guias')).filter((s) => !PAGINAS_DA_SECAO.temas.includes(s));
    assert.deepEqual(guias.sort(), [...PAGINAS_DA_SECAO.guias].sort(), `guias em ${idioma}`);
    assert.deepEqual((await slugs('fundamentos')).sort(), [...PAGINAS_DA_SECAO.fundamentos].sort(), `fundamentos em ${idioma}`);
  }
});

test('a seção sai do caminho, com Temas reunindo tema-a-mao', () => {
  assert.equal(secaoDaRota('/guias/instalacao/'), 'guias');
  assert.equal(secaoDaRota('/en/guias/tema-a-mao/'), 'temas');
  assert.equal(secaoDaRota('/es/componentes/'), 'componentes');
  assert.equal(secaoDaRota('/fundamentos/cores/'), 'fundamentos');
  for (const fora of ['/', '/en/', '/changelog/', '/es/licencas/', '/contribuicao/']) assert.equal(secaoDaRota(fora), '', fora);
});

for (const idioma of IDIOMAS) {
  test(`CA 1 e 5 (${idioma}): as quatro páginas de entrada existem e cada link de cartão e de lista aponta para uma página do dist`, async () => {
    for (const secao of SECOES) {
      const rota = rotaDaSecao(secao, idioma);
      const html = await ler(rota);
      const lista = hrefs(html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html).filter((h) => h.startsWith(`${PREFIXO[idioma]}/`) && !h.startsWith(`${PREFIXO[idioma]}/#`));
      const internos = lista.filter((h) => h !== rota && /\/(guias|fundamentos|componentes|temas)\//.test(h));
      assert.ok(internos.length > 0, `${rota}: sem links`);
      for (const h of internos) assert.ok(await existe(caminho(`../dist${h}index.html`)), `${rota} aponta para ${h}, que não existe`);
    }
  });

  test(`CA 2 (${idioma}): Componentes lista todos os componentes em cartões, por grupo, com nome, descrição e estado`, async () => {
    const html = await ler(rotaDaSecao('componentes', idioma));
    for (const c of COMPONENTES) {
      const cartao = html.match(new RegExp(`<li class="tg-cartao"[^>]*data-componente="${c.slug}"[\\s\\S]*?</li>`))?.[0];
      assert.ok(cartao, `${c.slug}: sem cartão`);
      assert.ok(cartao.includes(`href="${PREFIXO[idioma]}/componentes/${c.slug}/"`), `${c.slug}: link errado`);
      assert.ok(cartao.includes(c[idioma].nome) && cartao.includes(c[idioma].descricao.replace(/&/g, '&#38;')), `${c.slug}: nome ou descrição`);
      assert.ok(cartao.includes(ESTADOS[c.estado][idioma]), `${c.slug}: estado`);
      assert.match(cartao, /class="tg-previa" aria-hidden="true" inert/, `${c.slug}: a prévia precisa ficar fora da leitura e do Tab`);
    }
    for (const g of Object.values(GRUPOS)) if (COMPONENTES.some((c) => GRUPOS[c.grupo] === g)) assert.ok(html.includes(`>${g[idioma]}</h2>`), `grupo ${g[idioma]}`);
  });

  test(`CA 3 (${idioma}): o menu lateral não mistura seções`, async () => {
    const casos = [
      [`${PREFIXO[idioma]}/componentes/button/`, 'componentes'],
      [`${PREFIXO[idioma]}/componentes/`, 'componentes'],
      [`${PREFIXO[idioma]}/guias/instalacao-react/`, 'guias'],
      [`${PREFIXO[idioma]}/fundamentos/cores/`, 'fundamentos'],
      [`${PREFIXO[idioma]}/temas/`, 'temas'],
      [`${PREFIXO[idioma]}/guias/tema-a-mao/`, 'temas'],
    ];
    for (const [rota, secao] of casos) {
      const links = hrefs(lateral(await ler(rota)));
      assert.ok(links.length > 1, `${rota}: menu vazio`);
      for (const h of links) assert.equal(secaoDaRota(h), secao, `${rota}: o menu traz ${h}, de outra seção`);
    }
  });

  test(`CA 3 e P6 (${idioma}): Changelog, Contribuição e Licenças ficam sem menu lateral e mantêm o índice da página`, async () => {
    for (const p of ['changelog', 'contribuicao', 'licencas']) {
      const html = await ler(`${PREFIXO[idioma]}/${p}/`);
      assert.equal(lateral(html), '', `${p}: não devia ter menu lateral`);
      assert.match(html, /right-sidebar/, `${p}: perdeu o índice da página`);
    }
  });

  test(`CA 3 (${idioma}): anterior e próxima ficam dentro da seção`, async () => {
    const ultima = await ler(`${PREFIXO[idioma]}/guias/instalacao-angular/`);
    const bloco = (html) => html.match(/<div class="pagination-links[\s\S]*?<\/div>/)?.[0] ?? '';
    assert.deepEqual(hrefs(bloco(ultima)), [`${PREFIXO[idioma]}/guias/instalacao-react/`], 'a última página de Guias só tem "anterior"');
    const primeira = await ler(rotaDaSecao('componentes', idioma));
    assert.ok(hrefs(bloco(primeira)).every((h) => secaoDaRota(h) === 'componentes'), 'a entrada de Componentes só aponta dentro da seção');
  });
}

test('CA 4 e P12: os endereços publicados continuam existindo', async () => {
  const rotas = JSON.parse(await readFile(caminho('./rotas-publicadas.json'), 'utf8'));
  assert.ok(rotas.length > 30);
  for (const rota of rotas) assert.ok(await existe(caminho(`../dist${rota}index.html`)), `sumiu a rota publicada ${rota}`);
});

test('o cabeçalho leva às páginas de entrada, e a página de entrada marca a seção atual', async () => {
  const html = await ler('/componentes/');
  const menu = html.match(/<nav class="tg-menu"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual(hrefs(menu), ['/guias/', '/fundamentos/', '/componentes/', '/temas/']);
  assert.match(menu, /href="\/componentes\/" aria-current="page"/);
});

// Navegador: axe nas páginas de entrada, nos dois modos e em tela larga e estreita (cartões com componentes reais e contraste dos textos).
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let navegador;
let servidor;
let origem;
before(async () => {
  const raiz = fileURLToPath(new URL('../dist', import.meta.url));
  servidor = createServer(async (req, res) => {
    const alvo = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      const arq = join(raiz, alvo.endsWith('/') ? `${alvo}index.html` : alvo);
      const conteudo = await readFile(arq);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(arq)] ?? 'application/octet-stream' }).end(conteudo);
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

for (const idioma of IDIOMAS) {
  for (const modo of ['light', 'dark']) {
    for (const largura of [1280, 420]) {
      test(`CT-43: as páginas de entrada de ${idioma} passam no axe, modo ${modo}, ${largura} px`, async () => {
        const contexto = await navegador.newContext({ viewport: { width: largura, height: 900 } });
        for (const secao of SECOES) {
          const pagina = await contexto.newPage();
          await pagina.goto(`${origem}${rotaDaSecao(secao, idioma)}`);
          await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; }, modo);
          await pagina.addScriptTag({ content: axe });
          const achados = await pagina.evaluate(async () => (await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`));
          assert.deepEqual(achados, [], `${secao}`);
          await pagina.close();
        }
        await contexto.close();
      });
    }
  }
}

// Ajuste da PD no #90: os links do rodapé usam a cor de link do tema (claro #B3560A, escuro #FDB06B), por token, e não o azul padrão do navegador.
for (const [modo, esperada] of [['light', 'rgb(179, 86, 10)'], ['dark', 'rgb(253, 176, 107)']]) {
  test(`o rodapé usa a cor de link do tema no modo ${modo}`, async () => {
    const pagina = await navegador.newPage();
    await pagina.goto(`${origem}/componentes/`);
    await pagina.evaluate((m) => { document.documentElement.dataset.theme = m; document.documentElement.dataset.tgMode = m; }, modo);
    const cores = await pagina.$$eval('.tg-rodape-links a', (as) => as.map((a) => getComputedStyle(a).color));
    assert.equal(cores.length, 4);
    for (const cor of cores) assert.equal(cor, esperada);
    await pagina.close();
  });
}
