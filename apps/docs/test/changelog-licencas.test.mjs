// HIST-27: changelog a partir das Releases, página de contribuição e textos de licença dos pacotes.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ErroDeReleases, lerReleases, renderizarCorpo } from '../src/lib/releases.mjs';
import { PACOTES, lerLicencas } from '../src/lib/licencas.mjs';

const dist = (rota) => readFile(new URL(`../dist/${rota}/index.html`, import.meta.url), 'utf8');
const raiz = new URL('../../../', import.meta.url);
const decodificar = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const release = (tag, body) => ({ tag_name: tag, body, html_url: `https://github.com/x/y/releases/tag/${tag}`, draft: false });

function apiFalsa(paginas, { status = 200 } = {}) {
  const chamadas = [];
  const buscar = async (url) => {
    chamadas.push(url);
    const numero = Number(new URL(url).searchParams.get('page'));
    return { ok: status === 200, status, json: async () => paginas[numero - 1] ?? [] };
  };
  return { buscar, chamadas };
}

test('CT-27.03: lê todas as páginas da API, até vir uma vazia, na ordem da API', async () => {
  const { buscar, chamadas } = apiFalsa([[release('v3', 'a'), release('v2', 'b')], [release('v1', 'c')]]);
  const releases = await lerReleases({ buscar, arquivo: null });
  assert.deepEqual(releases.map((r) => r.tag), ['v3', 'v2', 'v1']);
  assert.equal(chamadas.length, 3, 'duas páginas com dados e a vazia que encerra');
  assert.ok(chamadas.every((u) => u.includes('per_page=100')));
});

test('CT-27.05: release sem corpo aparece só com a tag, sem falhar', async () => {
  const { buscar } = apiFalsa([[release('v1', null)]]);
  const [r] = await lerReleases({ buscar, arquivo: null });
  assert.equal(r.tag, 'v1');
  assert.equal(r.corpo, '');
  assert.equal(renderizarCorpo(r.corpo), '');
});

test('CT-27.06: API indisponível faz o build falhar com mensagem explícita, nunca uma lista vazia', async () => {
  await assert.rejects(lerReleases({ ...apiFalsa([], { status: 500 }), arquivo: null }), (e) => e instanceof ErroDeReleases && /500/.test(e.message));
  const semRede = async () => {
    throw new Error('sem rede');
  };
  await assert.rejects(lerReleases({ buscar: semRede, arquivo: null }), /sem rede/);
});

test('CT-27.02: o corpo em Markdown vira HTML com títulos abaixo do título da release, listas e links', () => {
  const html = renderizarCorpo('## Novidades\n\n- item um\n- [link](https://exemplo.com)\n');
  assert.match(html, /<h3>Novidades<\/h3>/);
  assert.match(html, /<li>item um<\/li>/);
  assert.match(html, /<a href="https:\/\/exemplo.com">link<\/a>/);
});

test('CT-27.01/03: a página Changelog lista uma seção por release, com a mesma tag e na ordem da fonte', async () => {
  const releases = await lerReleases();
  assert.ok(releases.length >= 1);
  const html = await dist('changelog');
  const tags = [...html.matchAll(/<section class="tg-release[^"]*"[^>]*>\s*<h2 id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(tags, releases.map((r) => r.tag));
  for (const r of releases) if (r.corpo.trim()) assert.ok(html.includes(renderizarCorpo(r.corpo).trim().split('\n')[0]), `corpo de ${r.tag}`);
});

test('CT-27.04: o CHANGELOG.md fica só na raiz, com as versões da mais nova para a mais antiga, datadas e com link', async () => {
  const texto = await readFile(new URL('CHANGELOG.md', raiz), 'utf8');
  const [topo, ...versoes] = [...texto.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  assert.equal(topo, '[Não publicado]');
  assert.ok(versoes.length >= 1);
  const numeros = versoes.map((titulo, i) => {
    const m = titulo.match(/^\[(\d+)\.(\d+)\.(\d+)\] - (\d{4}-\d{2}-\d{2}|em validação)$/);
    assert.ok(m, `título fora do formato: ${titulo}`);
    assert.ok(i === 0 || m[4] !== 'em validação', `só a versão mais nova pode estar em validação: ${titulo}`);
    assert.ok(texto.includes(`\n[${m[1]}.${m[2]}.${m[3]}]: https://github.com/AuronForge/tangerine-design-system/`), `sem link: ${titulo}`);
    return m.slice(1, 4).map(Number);
  });
  const ordenados = numeros.toSorted((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2]);
  assert.deepEqual(numeros, ordenados);
  for (const p of PACOTES) await assert.rejects(access(new URL(`packages/${p}/CHANGELOG.md`, raiz)));
});

test('CT-27.09/10: a página Licenças mostra, para os cinco pacotes, o LICENSE.md e o THIRD-PARTY-NOTICES.md byte a byte', async () => {
  const html = await dist('licencas');
  for (const pacote of PACOTES) {
    for (const [tipo, arquivo] of [['licenca', 'LICENSE.md'], ['avisos', 'THIRD-PARTY-NOTICES.md']]) {
      const original = await readFile(new URL(`packages/${pacote}/${arquivo}`, raiz), 'utf8');
      const m = html.match(new RegExp(`<pre[^>]*data-texto="${tipo}"[^>]*data-pacote="${pacote}"[^>]*>([\\s\\S]*?)</pre>`));
      assert.ok(m, `${arquivo} de ${pacote} ausente da página`);
      assert.equal(decodificar(m[1]), original, `${arquivo} de ${pacote} difere do arquivo do pacote`);
    }
  }
});

test('CT-27.11: o texto vem da pasta do pacote, não de uma cópia da raiz', async () => {
  const pasta = await mkdtemp(path.join(tmpdir(), 'tg-licencas-'));
  for (const p of PACOTES) {
    await mkdir(path.join(pasta, p));
    await writeFile(path.join(pasta, p, 'LICENSE.md'), `licença do pacote ${p}\n`);
    await writeFile(path.join(pasta, p, 'THIRD-PARTY-NOTICES.md'), `avisos do pacote ${p}\n`);
  }
  const lidas = await lerLicencas(pasta);
  assert.deepEqual(lidas.map((l) => l.pacote), PACOTES);
  for (const l of lidas) {
    assert.equal(l.licenca, `licença do pacote ${l.pacote}\n`);
    assert.notEqual(l.licenca, await readFile(new URL('LICENSE.md', raiz), 'utf8'));
  }
});

test('CT-27.07: a Contribuição descreve branch, PR, título em Conventional Commits e portões, nessa ordem', async () => {
  const html = await dist('contribuicao');
  const ordem = ['Branch.', 'Pull request.', 'Verificações.', 'Portões de revisão.', 'Merge.'].map((t) => html.indexOf(t));
  assert.ok(ordem.every((i) => i >= 0), 'passo ausente');
  assert.deepEqual([...ordem].sort((a, b) => a - b), ordem, 'passos fora de ordem');
});

test('CT-27.08: a Contribuição não expõe nomes de papéis internos', async () => {
  const html = (await dist('contribuicao')).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const papeis = ['UI Developer', 'UX Writer', 'Product Designer', 'Product Manager', 'TechLead', 'Tech Lead', 'Gestor de Projetos', 'Release Manager', 'Arquiteto', 'Especialista de Acessibilidade', 'UI/UX'];
  for (const papel of papeis) assert.ok(!html.includes(papel), `nome de papel interno na página: ${papel}`);
  assert.ok(!/\bQA\b/.test(html), 'nome de papel interno na página: QA');
});

test('CT-27.15: toda página tem o link Licenças no rodapé e a navegação lista as três páginas', async () => {
  for (const rota of ['changelog', 'contribuicao', 'licencas', 'fundamentos/cores', 'guias/tema-a-mao']) {
    const html = await dist(rota);
    assert.match(html, /<p class="tg-rodape-licencas[^"]*"[^>]*><a href="\/licencas\/">Licenças<\/a><\/p>/, `rodapé de ${rota}`);
  }
  const html = await dist('changelog');
  for (const href of ['/changelog/', '/contribuicao/', '/licencas/']) assert.ok(html.includes(`href="${href}"`), `navegação: ${href}`);
});

test('PM/Mantenedor: a Contribuição diz, nos três idiomas, que por ora só há relatos e sugestões e que código depende de acordo escrito em preparação', async () => {
  const esperado = { '': ['só relatos e sugestões', 'acordo de contribuição escrito'], 'en/': ['only bug reports and suggestions', 'written contribution agreement'], 'es/': ['solo acepta reportes y sugerencias', 'acuerdo de contribución por escrito'] };
  for (const [prefixo, trechos] of Object.entries(esperado)) {
    const html = await dist(`${prefixo}contribuicao`);
    for (const trecho of trechos) assert.ok(html.includes(trecho), `${prefixo}contribuicao: ${trecho}`);
    assert.ok(html.includes('6.3'), `${prefixo}contribuicao: cláusula 6.3`);
  }
});

test('Arquiteto: HTML cru no corpo da release é escapado, não interpretado', () => {
  const html = renderizarCorpo('texto <script>alert(1)</script> e <img src=x onerror=alert(1)>\n\n<div>bloco</div>\n');
  assert.ok(!/<script|<img|<div/.test(html), html);
  assert.match(html, /&lt;script&gt;/);
});

test('CT-27.sec: links com esquema perigoso e imagens do corpo da release não viram HTML ativo', () => {
  const html = renderizarCorpo('[ruim](javascript:alert(1)) [bom](https://exemplo.com) ![rastro](https://atacante.example/x.png)\n');
  assert.ok(!/javascript:/i.test(html), html);
  assert.ok(html.includes('<a href="https://exemplo.com">bom</a>'), html);
  assert.ok(!html.includes('<img'), html);
});

test('WCAG 3.1.2: o corpo das releases, escrito em português, declara lang="pt-BR" nas páginas en e es', async () => {
  const releases = await lerReleases();
  assert.ok(releases.some((r) => r.corpo.trim()), 'a fixture precisa ter ao menos uma release com corpo');
  for (const rota of ['changelog', 'en/changelog', 'es/changelog']) {
    assert.match(await dist(rota), /<div class="tg-release__corpo" lang="pt-BR">/, rota);
  }
});
