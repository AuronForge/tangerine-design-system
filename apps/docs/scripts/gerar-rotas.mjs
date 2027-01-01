// Gera dist/rotas.json (HIST-46): as rotas publicadas desta versão, para o seletor de outra versão saber se a página existe aqui
// sem abrir a página (que não libera CORS). Roda depois do `astro build`.
import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rotasDasPaginas } from '../src/lib/versoes.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const arquivos = (await readdir(dist, { recursive: true })).map((a) => a.split(path.sep).join('/'));
await writeFile(path.join(dist, 'rotas.json'), `${JSON.stringify(rotasDasPaginas(arquivos))}\n`);
