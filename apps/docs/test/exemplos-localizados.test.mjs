// HIST-45 (PR B): os exemplos de código dos formulários trazem o rótulo do botão no idioma da página (em/es), não "Salvar".
// Depende do `build` do docs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const ler = (caminho) => readFile(new URL(caminho, import.meta.url), 'utf8');
const IDIOMAS = { pt: ['componentes', 'Salvar'], en: ['en/componentes', 'Save'], es: ['es/componentes', 'Guardar'] };

for (const slug of ['checkbox', 'checkbox-group', 'switch', 'radio-group', 'text-input']) {
  for (const [idioma, [rota, rotulo]] of Object.entries(IDIOMAS)) {
    test(`HIST-45: os exemplos de ${slug} em ${idioma} mostram o botão como "${rotulo}"`, async () => {
      const html = await ler(`../dist/${rota}/${slug}/exemplos/index.html`);
      // O código aparece como texto nos blocos; o rótulo vem do atributo label do botão.
      const rotulos = [...html.matchAll(/label=(?:"|&#x22;|&quot;)(Salvar|Save|Guardar)(?:"|&#x22;|&quot;)/g)].map((m) => m[1]);
      if (idioma === 'pt') assert.ok(!rotulos.length || rotulos.every((r) => r === 'Salvar'));
      else {
        assert.ok(!/Salvar/.test(html), `${idioma}/${slug}: sobrou "Salvar" nos exemplos`);
        if (rotulos.length) assert.ok(rotulos.every((r) => r === rotulo), `${idioma}/${slug}: ${rotulos}`);
      }
    });
  }
}
