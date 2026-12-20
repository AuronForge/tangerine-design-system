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
