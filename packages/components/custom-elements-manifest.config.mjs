// Gera o custom-elements.json a partir do código compilado em src (ADR-0006: fonte única para adaptadores e documentação).
// Os atributos herdados da base (BotaoBase) saem com o padrão da base; o campo do filho já traz o padrão certo (ex.: `variant` = 'text'
// no tg-icon-button). Alinha o atributo ao campo para que adaptadores, tabela de API e Storybook publiquem o mesmo padrão.
const alinharPadroesHerdados = {
  name: 'alinhar-padroes-herdados',
  packageLinkPhase({ customElementsManifest }) {
    for (const modulo of customElementsManifest.modules ?? []) {
      for (const declaracao of modulo.declarations ?? []) {
        for (const atributo of declaracao.attributes ?? []) {
          const campo = (declaracao.members ?? []).find((m) => m.kind === 'field' && m.attribute === atributo.name);
          if (campo?.default !== undefined && campo.default !== atributo.default) atributo.default = campo.default;
        }
      }
    }
  },
};

export default {
  plugins: [alinharPadroesHerdados],
  globs: ['src/button/botao-base.ts', 'src/button/button.ts', 'src/heading/heading.ts', 'src/icon-button/icon-button.ts', 'src/icon/icon.ts', 'src/link/link.ts', 'src/text/text.ts'],
  outdir: 'dist',
  litelement: true,
  dev: false,
};
