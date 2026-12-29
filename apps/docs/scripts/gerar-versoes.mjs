// Gera public/versoes.json (HIST-46): a lista de versões lida pelo seletor do cabeçalho de qualquer versão do site.
// O arquivo é gerado no build e não é versionado.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listaDeVersoes } from '../src/lib/versoes.mjs';
import { lerReleases } from '../src/lib/releases.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destino = path.join(raiz, 'public/versoes.json');
await mkdir(path.dirname(destino), { recursive: true });
await writeFile(destino, `${JSON.stringify(listaDeVersoes(await lerReleases()), null, 2)}\n`);
