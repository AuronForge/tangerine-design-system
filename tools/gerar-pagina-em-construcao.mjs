// Gera a página estática "em construção" que o deploy da HIST-05 envia ao Cloudflare Pages.
// Os apps de documentação e de Storybook ganham conteúdo real nas entregas seguintes.
// Uso: node tools/gerar-pagina-em-construcao.mjs <pasta-do-app> "<título>"
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [pasta, titulo] = process.argv.slice(2);
if (!pasta || !titulo) {
  console.error('Uso: node tools/gerar-pagina-em-construcao.mjs <pasta-do-app> "<título>"');
  process.exit(1);
}

const escapar = (texto) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const saida = join(pasta, 'dist');
mkdirSync(saida, { recursive: true });
writeFileSync(
  join(saida, 'index.html'),
  `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Tangerine · ${escapar(titulo)}</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #121619; color: #fff; }
      main { text-align: center; padding: 2rem; }
      h1 { font-size: 1.5rem; margin: 0 0 .5rem; }
      p { margin: 0; color: #b8bec4; }
    </style>
  </head>
  <body>
    <main>
      <h1>Tangerine · ${escapar(titulo)}</h1>
      <p>Em construção.</p>
    </main>
  </body>
</html>
`,
);
console.log(`Página em construção gerada em ${join(saida, 'index.html')}`);
