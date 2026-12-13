// Copia os arquivos gerados para o dist, que é o que os exports do pacote publicam (HIST-07).
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await mkdir(path.join(raiz, 'dist'), { recursive: true });
for (const nome of ['tangerine.css', 'theme-template.css', 'tokens.json']) {
  await copyFile(path.join(raiz, 'generated', nome), path.join(raiz, 'dist', nome));
}
