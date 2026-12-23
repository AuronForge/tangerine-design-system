// Textos de licença exibidos na docs (HIST-27, critério 3): lidos de packages/<pacote>/, nunca das cópias da raiz, sem alterar nada.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const PACOTES = ['tokens', 'icons', 'components', 'react', 'angular'];

/** Raiz dos pacotes. O build do docs roda em apps/docs; TG_PACOTES_DIR permite apontar outra pasta nos testes. */
export function pastaDosPacotes() {
  return process.env.TG_PACOTES_DIR ?? path.resolve(process.cwd(), '../../packages');
}

/** @returns {Promise<{ pacote: string, nome: string, licenca: string, avisos: string }[]>} */
export async function lerLicencas(pasta = pastaDosPacotes()) {
  return Promise.all(
    PACOTES.map(async (pacote) => ({
      pacote,
      nome: `@auronforge/tangerine-${pacote}`,
      licenca: await readFile(path.join(pasta, pacote, 'LICENSE.md'), 'utf8'),
      avisos: await readFile(path.join(pasta, pacote, 'THIRD-PARTY-NOTICES.md'), 'utf8'),
    })),
  );
}
