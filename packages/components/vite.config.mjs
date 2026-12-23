import { defineConfig } from 'vite';

// Bundle CDN (HIST-21, DA-22/DA-22b): um único arquivo ESM com Lit e os componentes, servido pelo jsDelivr a partir do npm.
// Não define NODE_ENV: os avisos `[tangerine]` de desenvolvimento continuam ligados no bundle.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    // Sem sourcemap: o tarball não publica arquivos .map (verificar:pacotes).
    sourcemap: false,
    minify: true,
    // O minificador apaga os comentários por padrão: os de licença (Lit e Font Awesome, CC BY 4.0) precisam ficar no bundle.
    rollupOptions: { output: { comments: { legal: true } } },
    lib: { entry: 'src/cdn.ts', formats: ['es'], fileName: () => 'tangerine.js' },
  },
});
