// Defeito achado pela QA (29/12): páginas com exemplo ao vivo sem o <script> do bundle, e o exemplo ficava vazio (Text Input, Checkbox, Switch, Radio Group, Chip, Badge).
// Todo elemento tg-* que uma página põe no HTML tem de estar definido no navegador depois do carregamento. Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const raiz = fileURLToPath(new URL('../dist', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
// Páginas HTML do build com algum elemento tg-* no markup (os trechos de código mostram o mesmo texto em <span>, sem criar elemento).
const paginas = [];
for (const arquivo of await readdir(raiz, { recursive: true })) {
  const caminho = arquivo.split('\\').join('/');
  if (!caminho.endsWith('index.html') || caminho.startsWith('pagefind')) continue;
  if (/<tg-[a-z-]+[\s>]/.test(await readFile(join(raiz, caminho), 'utf8'))) paginas.push(`/${caminho.replace(/index\.html$/, '')}`);
}

let navegador;
let servidor;
let origem;
before(async () => {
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

test('há páginas com exemplo ao vivo nos três idiomas (a conferência abaixo não pode ficar vazia)', () => {
  assert.ok(paginas.length >= 20, `${paginas.length} páginas`);
  for (const prefixo of ['/en/', '/es/']) assert.ok(paginas.some((p) => p.startsWith(`${prefixo}componentes/`)), `nenhuma página de componente em ${prefixo}`);
  assert.ok(paginas.includes('/componentes/text-input/') && paginas.includes('/componentes/badge/') && paginas.includes('/componentes/chip/'));
});

test('todo elemento tg-* de toda página do site está definido depois de carregar (exemplo ao vivo nunca vazio)', async () => {
  const contexto = await navegador.newContext();
  const problemas = [];
  for (const rota of paginas) {
    const pagina = await contexto.newPage();
    await pagina.goto(`${origem}${rota}`);
    await pagina.waitForFunction(() => document.readyState === 'complete');
    const indefinidos = await pagina.evaluate(async () => {
      const tags = [...new Set([...document.querySelectorAll('*')].map((e) => e.localName).filter((n) => n.startsWith('tg-')))];
      await Promise.race([Promise.all(tags.map((t) => customElements.whenDefined(t))), new Promise((ok) => setTimeout(ok, 3000))]);
      return tags.filter((t) => !customElements.get(t));
    });
    if (indefinidos.length > 0) problemas.push(`${rota}: ${indefinidos.join(', ')}`);
    await pagina.close();
  }
  assert.deepEqual(problemas, []);
  await contexto.close();
});

// HIST-49 (QA): o vão do exemplo ao vivo é o do componente. As margens de texto do Starlight somavam 16 px ao `gap="sm"`.
for (const caminho of ['/componentes/stack/exemplos/', '/en/componentes/stack/exemplos/', '/es/componentes/stack/exemplos/']) {
  test(`o exemplo ao vivo do Stack tem 8 px entre os itens: ${caminho}`, async () => {
    const pagina = await navegador.newPage();
    try {
      await pagina.goto(`${origem}${caminho}`, { waitUntil: 'networkidle' });
      await pagina.waitForFunction(() => customElements.get('tg-stack'));
      const vaos = await pagina.locator('.tg-exemplo-vivo tg-stack > tg-box').evaluateAll((itens) => {
        const r = itens.map((i) => i.getBoundingClientRect());
        return r.slice(1).map((atual, n) => atual.top - r[n].bottom);
      });
      assert.deepEqual(vaos.map(Math.round), [8, 8]);
    } finally {
      await pagina.close();
    }
  });
}

for (const caminho of ['/componentes/container/exemplos/', '/en/componentes/container/exemplos/', '/es/componentes/container/exemplos/']) {
  test(`o exemplo ao vivo do Container ocupa a moldura com 16 px de margem: ${caminho}`, async () => {
    const pagina = await navegador.newPage();
    try {
      await pagina.goto(`${origem}${caminho}`, { waitUntil: 'networkidle' });
      await pagina.waitForFunction(() => customElements.get('tg-container'));
      const r = await pagina.locator('.tg-exemplo-vivo tg-container').evaluate((c) => {
        const fora = c.getBoundingClientRect();
        const dentro = c.firstElementChild.getBoundingClientRect();
        return [dentro.left - fora.left, fora.right - dentro.right, dentro.height];
      });
      assert.deepEqual(r.slice(0, 2).map(Math.round), [16, 16]);
      assert.ok(r[2] > 0);
    } finally {
      await pagina.close();
    }
  });
}

for (const caminho of ['/componentes/grid/exemplos/', '/en/componentes/grid/exemplos/', '/es/componentes/grid/exemplos/']) {
  test(`o exemplo ao vivo do Grid tem 3 colunas com 8 px de vão: ${caminho}`, async () => {
    const pagina = await navegador.newPage();
    try {
      await pagina.goto(`${origem}${caminho}`, { waitUntil: 'networkidle' });
      await pagina.waitForFunction(() => customElements.get('tg-grid-item'));
      const r = await pagina.locator('.tg-exemplo-vivo tg-grid > *').evaluateAll((itens) => itens.map((i) => i.getBoundingClientRect().toJSON()));
      assert.equal(Math.round(r[1].left - r[0].right), 8);
      assert.equal(Math.round(r[2].top - r[0].bottom), 8);
      assert.ok(r[0].width > r[1].width * 2, `span 2: ${r[0].width} e ${r[1].width}`);
    } finally {
      await pagina.close();
    }
  });
}

