// CT-10.02: o theme-template.css é a lista oficial do que se pode sobrescrever e bate com o tokens.json.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ler = (caminho) => readFile(fileURLToPath(new URL(caminho, import.meta.url)), 'utf8');
const SEM_VARIAVEL = new Set(['breakpoint', 'motion', 'z-index']);

/** Nomes `--tg-*` de todos os tokens de um modo do tokens.json (`$root` é o próprio grupo). */
function nomes(no, caminho = [], saida = []) {
  for (const [chave, valor] of Object.entries(no)) {
    if (chave.startsWith('$') && chave !== '$root') continue;
    const novo = chave === '$root' ? caminho : [...caminho, chave];
    if (valor && typeof valor === 'object' && '$value' in valor) saida.push(`--tg-${novo.join('-')}`);
    else if (valor && typeof valor === 'object') nomes(valor, novo, saida);
  }
  return saida;
}

const comentadas = (texto) => [...texto.matchAll(/^\s*\/\* (--tg-[a-z0-9-]+): .+; \*\/$/gm)].map((m) => m[1]);

test('CT-10.02: o modelo lista, comentado, todo token sobrescrevível do tokens.json, na estrutura de modos', async () => {
  const json = JSON.parse(await ler('../generated/tokens.json'));
  const modelo = await ler('../generated/theme-template.css');
  const claro = /:root,\n\[data-tg-mode="light"\] \{\n([\s\S]*?)\n\}/.exec(modelo)?.[1] ?? '';
  const escuro = /^\[data-tg-mode="dark"\] \{\n([\s\S]*?)\n\}/m.exec(modelo)?.[1] ?? '';
  const auto = /@media \(prefers-color-scheme: dark\) \{\n\s*:root:where\(:not\(\[data-tg-mode="light"\]\)\) \{\n([\s\S]*?)\n\s*\}\n\}/.exec(modelo)?.[1] ?? '';

  const esperadoClaro = Object.entries(json.modes.light)
    .filter(([grupo]) => !SEM_VARIAVEL.has(grupo))
    .flatMap(([grupo, no]) => nomes({ [grupo]: no }));
  const esperadoEscuro = nomes({ color: json.modes.dark.color, shadow: json.modes.dark.shadow });

  assert.deepEqual(comentadas(claro).sort(), esperadoClaro.sort(), 'bloco claro');
  assert.deepEqual(comentadas(escuro).sort(), esperadoEscuro.sort(), 'bloco escuro');
  assert.deepEqual(comentadas(auto).sort(), esperadoEscuro.sort(), 'bloco escuro automático');
  assert.equal(/^\s*--tg-/m.test(modelo), false, 'o modelo não pode ter nenhuma variável ativa');
});

test('CT-10.02: o modelo avisa, junto das cores, que trocar cor exige conferir o contraste (4,5:1 e 3:1)', async () => {
  const modelo = await ler('../generated/theme-template.css');
  const avisos = modelo.match(/ao trocar uma cor, confira o contraste[\s\S]*?4,5:1[\s\S]*?3:1/g) ?? [];
  assert.equal(avisos.length, 3, 'um aviso em cada bloco (claro, escuro e escuro automático)');
});

test('CT-10.02: um token faltando no modelo seria detectado', () => {
  assert.notDeepEqual(comentadas('  /* --tg-a: 1; */').sort(), ['--tg-a', '--tg-b']);
});
