// CT-07.02: todo nome de variável segue --tg-{categoria}-{papel}-{variante}-{estado}, em kebab-case, sem "default".
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { raiz } from './auxiliar.mjs';

// Vocabulário fechado (contrato do Arquiteto, 12/12). Uma palavra fora dele reprova o nome.
const PALAVRAS = {
  color: [
    'surface', 'subtle', 'raised', 'placeholder', 'text', 'primary', 'secondary', 'tertiary', 'disabled', 'on', 'action', 'brand', 'link', 'focus', 'ring',
    'border', 'field', 'divider', 'feedback', 'success', 'warning', 'error', 'info', 'background', 'hover', 'pressed',
  ],
  space: ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16', 'xs', 'sm', 'md', 'lg', 'xl'],
  size: ['control', 'sm', 'md', 'lg'],
  focus: ['ring', 'width', 'offset'],
  radius: ['none', 'sm', 'md', 'lg', 'full'],
  border: ['width', 'thin', 'thick'],
  shadow: ['sm', 'md', 'lg'],
  font: ['line', 'height', 'body', 'heading', 'control', 'family', 'text', 'mono', 'weight', 'regular', 'medium', 'semibold', 'bold', 'size', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'],
};

/** Devolve o motivo da reprovação de um nome, ou null se estiver conforme. */
export function problemaNoNome(nome) {
  if (!/^--tg-[a-z0-9]+(-[a-z0-9]+)+$/.test(nome)) return 'fora do kebab-case --tg-...';
  const [categoria, ...resto] = nome.slice('--tg-'.length).split('-');
  if (!(categoria in PALAVRAS)) return `categoria desconhecida: ${categoria}`;
  if (resto.includes('default')) return 'o estado default é omitido do nome';
  const fora = resto.filter((palavra) => !PALAVRAS[categoria].includes(palavra));
  if (fora.length) return `palavra fora do vocabulário: ${fora.join(', ')}`;
  return null;
}

async function nomesGerados() {
  const css = await readFile(path.join(raiz, 'generated', 'tangerine.css'), 'utf8');
  return [...new Set([...css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]))];
}

test('CT-07.02: os nomes gerados seguem o padrão, em inglês e dentro do vocabulário', async () => {
  const nomes = await nomesGerados();
  assert.ok(nomes.length > 40, 'poucos tokens gerados');
  for (const nome of nomes) assert.equal(problemaNoNome(nome), null, `${nome}: ${problemaNoNome(nome)}`);
});

test('CT-07.02 (negativo): o validador recusa nome fora do padrão ou do vocabulário', () => {
  const ruins = [
    '--tg-color-action-primary-default',
    '--tgColorSurface',
    '--tg-color-acao-primaria',
    '--color-surface',
    '--tg-cor-fundo',
    '--tg-color-acao-sucesso',
    '--tg-color-action-primary-bogus',
  ];
  for (const ruim of ruins) assert.notEqual(problemaNoNome(ruim), null, `${ruim} deveria ser recusado`);
});
