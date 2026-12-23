// Regenera os arquivos de generated/ e limpa o dist antes do tsc (HIST-07).
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarTokens } from './gerar-tokens.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await rm(path.join(raiz, 'dist'), { recursive: true, force: true });
await gerarTokens();
