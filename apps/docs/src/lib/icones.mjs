// Índice de ícones gerado pelo tangerine-icons no build (HIST-28): nunca é escrito à mão.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// O Astro empacota este arquivo no build: o caminho parte da pasta do projeto, onde o build roda.
const arquivo = path.resolve(process.cwd(), '../../packages/icons/indice/icones.json');

/** Ícones de um estilo (`solid`, `regular` ou `brands`), em ordem alfabética. */
export async function lerIcones(estilo) {
  const indice = JSON.parse(await readFile(arquivo, 'utf8'));
  return indice.filter((i) => i.estilo === estilo).sort((a, b) => (a.nome < b.nome ? -1 : 1));
}
