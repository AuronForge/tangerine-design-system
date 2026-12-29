// Copia o bundle CDN do pacote de componentes para o exemplo em HTML puro (HIST-21, CA4).
// A cópia é gerada no build e não é versionada (apps/docs/public/exemplos/tangerine.js).
import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = path.resolve(raiz, '../../packages/components/dist/tangerine.js');
const destino = path.join(raiz, 'public/exemplos/tangerine.js');
await mkdir(path.dirname(destino), { recursive: true });
await copyFile(origem, destino);

// Módulos dos ícones que a página de Ícones carrega sob demanda (HIST-28). As marcas ficam de fora: a documentação não as desenha.
const icones = path.join(raiz, 'public/exemplos/icones');
await rm(icones, { recursive: true, force: true });
await cp(path.resolve(raiz, '../../packages/icons/dist/fa'), path.join(icones, 'fa'), { recursive: true, filter: (arquivo) => !arquivo.endsWith('.d.ts') });
