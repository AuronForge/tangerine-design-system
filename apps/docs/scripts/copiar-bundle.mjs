// Copia o bundle CDN do pacote de componentes para o exemplo em HTML puro (HIST-21, CA4).
// A cópia é gerada no build e não é versionada (apps/docs/public/exemplos/tangerine.js).
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = path.resolve(raiz, '../../packages/components/dist/tangerine.js');
const destino = path.join(raiz, 'public/exemplos/tangerine.js');
await mkdir(path.dirname(destino), { recursive: true });
await copyFile(origem, destino);
