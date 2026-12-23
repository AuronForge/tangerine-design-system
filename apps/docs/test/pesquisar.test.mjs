// BUG-02 (WCAG 2.5.3): o nome acessível do botão Pesquisar contém o atalho visível, nos três idiomas e no Mac.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const dist = (rota) => fileURLToPath(new URL(`../dist${rota}index.html`, import.meta.url));
let navegador;

before(async () => {
  navegador = await chromium.launch(process.env['TG_CHROMIUM'] ? { executablePath: process.env['TG_CHROMIUM'] } : {});
});
after(() => navegador?.close());

for (const [rota, nome, tecla, plataforma] of [
  ['/', 'Pesquisar Ctrl K', 'Control+K', 'Linux x86_64'],
  ['/en/', 'Search Ctrl K', 'Control+K', 'Linux x86_64'],
  ['/es/', /^\S+ Ctrl K$/, 'Control+K', 'Linux x86_64'],
  ['/en/', 'Search ⌘ K', 'Meta+K', 'MacIntel'],
]) {
  test(`BUG-02: o botão Pesquisar de ${rota} (${plataforma}) inclui o atalho no nome e passa no axe`, async () => {
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } });
    await contexto.addInitScript((p) => Object.defineProperty(navigator, 'platform', { get: () => p }), plataforma);
    const pagina = await contexto.newPage();
    await pagina.goto(`file://${dist(rota)}`);
    await pagina.addScriptTag({ content: axe });
    const r = await pagina.evaluate(async () => {
      const botao = document.querySelector('button[data-open-modal]');
      const x = await axe.run('button[data-open-modal]', { runOnly: ['label-content-name-mismatch'] });
      return { nome: botao.getAttribute('aria-label'), atalho: botao.getAttribute('aria-keyshortcuts'), violacoes: x.violations.map((v) => v.id) };
    });
    await contexto.close();
    if (typeof nome === 'string') assert.equal(r.nome, nome);
    else assert.match(r.nome, nome);
    assert.equal(r.atalho, tecla);
    assert.deepEqual(r.violacoes, []);
  });
}

// Condição 1 da Acessibilidade: sem JavaScript o botão nasce desabilitado (o Starlight 0.43.3 só o habilita no script) e o atalho
// nasce oculto, então o atalho no nome, que também vem de script, não deixa uma violação ativa para quem não tem JS.
test('BUG-02: o HTML entregue tem o botão Pesquisar desabilitado e o atalho oculto até o script rodar', async () => {
  const html = await readFile(dist('/en/'), 'utf8');
  assert.match(html, /<button data-open-modal disabled /);
  assert.match(html, /<kbd class="[^"]*" style="display: none"/);
});
