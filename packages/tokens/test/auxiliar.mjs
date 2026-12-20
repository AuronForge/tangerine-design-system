import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ARQUIVOS_GERADOS = ['tangerine.css', 'theme-template.css', 'tokens.json'];

export async function lerJson(...partes) {
  return JSON.parse(await readFile(path.join(...partes), 'utf8'));
}

/** Percorre uma árvore DTCG e devolve as folhas como [caminho, token]. Um token tem `$value`. */
export function folhas(no, caminho = []) {
  const saida = [];
  for (const [chave, valor] of Object.entries(no)) {
    if (chave.startsWith('$') && chave !== '$root') continue;
    if (valor && typeof valor === 'object' && '$value' in valor) saida.push([[...caminho, chave], valor]);
    else if (valor && typeof valor === 'object') saida.push(...folhas(valor, [...caminho, chave]));
  }
  return saida;
}

/** Resolve `{a.b.c}` seguindo as referências até o valor final, procurando em todas as árvores dadas. */
export function resolver(valor, arvores) {
  if (typeof valor !== 'string' || !/^\{.+\}$/.test(valor)) return valor;
  const caminho = valor.slice(1, -1).split('.');
  for (const arvore of arvores) {
    let no = arvore;
    for (const parte of caminho) no = no?.[parte];
    if (no && '$value' in no) return resolver(no.$value, arvores);
    if (no?.$root) return resolver(no.$root.$value, arvores);
  }
  throw new Error(`Referência sem destino: ${valor}`);
}

export async function lerPasta(pasta) {
  const saida = {};
  for (const nome of (await readdir(pasta)).sort()) saida[nome] = await readFile(path.join(pasta, nome), 'utf8');
  return saida;
}

/** Lê o tangerine.css gerado e devolve as variáveis de cada bloco: claro (:root), escuro explícito e escuro automático. */
export function lerBlocosCss(css) {
  const variaveis = (texto) => new Map([...texto.matchAll(/^\s*(--tg-[a-z0-9-]+):\s*(.+);$/gm)].map((m) => [m[1], m[2]]));
  const claro = /:root,\n\[data-tg-mode="light"\] \{\n([\s\S]*?)\n\}/.exec(css);
  const escuro = /^\[data-tg-mode="dark"\] \{\n([\s\S]*?)\n\}/m.exec(css);
  const auto = /@media \(prefers-color-scheme: dark\) \{\n\s*:root:where\(:not\(\[data-tg-mode="light"\]\)\) \{\n([\s\S]*?)\n\s*\}\n\}/.exec(css);
  return {
    claro: variaveis(claro?.[1] ?? ''),
    escuro: variaveis(escuro?.[1] ?? ''),
    auto: variaveis(auto?.[1] ?? ''),
  };
}

/** Luminância relativa WCAG 2.x de uma cor #rrggbb. Lança erro com outro formato, para o teste não passar em silêncio. */
export function luminancia(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Cor fora do formato #rrggbb: ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razao(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

/** Confere os pares contra um mapa de variáveis; devolve a lista de falhas (vazia se todos passam). */
export function validarPares(pares, cores, modo) {
  const falhas = [];
  for (const { frente, fundo, minimo } of pares) {
    const a = cores.get(`--tg-${frente}`);
    const b = cores.get(`--tg-${fundo}`);
    if (!a || !b) {
      falhas.push(`${modo}: par com token inexistente: ${frente} / ${fundo}`);
      continue;
    }
    const valor = razao(a, b);
    if (!(valor >= minimo)) falhas.push(`${modo}: ${frente} (${a}) sobre ${fundo} (${b}) = ${valor.toFixed(2)}:1, mínimo ${minimo}:1`);
  }
  return falhas;
}

/** Modos efetivos de um produto: tema padrão e, depois, a folha do produto (a ordem de carga decide, doc 07). */
export function modosEfetivos(padrao, produto = { claro: new Map(), escuro: new Map(), auto: new Map() }) {
  const claro = new Map([...padrao.claro, ...produto.claro]);
  return {
    claro,
    escuro: new Map([...padrao.claro, ...padrao.escuro, ...produto.claro, ...produto.escuro]),
    auto: new Map([...padrao.claro, ...padrao.auto, ...produto.claro, ...produto.auto]),
  };
}
