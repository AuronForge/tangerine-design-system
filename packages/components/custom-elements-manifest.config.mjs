// Gera o custom-elements.json a partir do código compilado em src (ADR-0006: fonte única para adaptadores e documentação).
export default {
  globs: ['src/button/botao-base.ts', 'src/button/button.ts', 'src/heading/heading.ts', 'src/icon-button/icon-button.ts', 'src/icon/icon.ts', 'src/link/link.ts', 'src/text/text.ts'],
  outdir: 'dist',
  litelement: true,
  dev: false,
};
