// Copia os arquivos gerados para o dist, que é o que os exports do pacote publicam (HIST-07).
import { copyFile, cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await mkdir(path.join(raiz, 'dist'), { recursive: true });
for (const nome of ['tangerine.css', 'theme-template.css', 'tokens.json']) {
  await copyFile(path.join(raiz, 'generated', nome), path.join(raiz, 'dist', nome));
}

// Fontes opcionais (HIST-11): fonts.css na raiz do dist e os woff2 e a licença em dist/fonts.
await copyFile(path.join(raiz, 'fonts', 'fonts.css'), path.join(raiz, 'dist', 'fonts.css'));
await cp(path.join(raiz, 'fonts'), path.join(raiz, 'dist', 'fonts'), {
  recursive: true,
  filter: (origem) => !origem.endsWith('fonts.css'),
});
