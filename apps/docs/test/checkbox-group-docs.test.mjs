// HIST-55 (CT-55.22): página do Checkbox Group nas quatro abas e nos três idiomas, com API e exemplo preenchido. Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const PAGINAS = { pt: ['componentes/checkbox-group', 'Interesses'], en: ['en/componentes/checkbox-group', 'Interests'], es: ['es/componentes/checkbox-group', 'Intereses'] };

for (const [idioma, [rota, legenda]] of Object.entries(PAGINAS)) {
  test(`a página do Checkbox Group em ${idioma} traz a caixa pai, a API e o exemplo no idioma`, async () => {
    assert.match(await ler(`../dist/${rota}/index.html`), /select-all/);
    assert.match(await ler(`../dist/${rota}/api/index.html`), /select-all/);
    const exemplos = await ler(`../dist/${rota}/exemplos/index.html`);
    assert.match(exemplos, new RegExp(`data-exemplo="checkbox-group"[^>]*><tg-checkbox-group label="${legenda}" name="interesses" select-all>`));
    assert.match(exemplos, /data-story="components-checkbox-group--playground"/);
  });
}
