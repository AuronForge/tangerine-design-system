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

// T6 da HIST-32 (DA-47c): as tags JSDoc `@formValue` (propriedade que carrega o valor) e `@formEvent` (evento que o anuncia) são o
// contrato dos campos. O plugin as grava em `declaration.formulario = { valor, evento }`; o gerador de adaptadores lê dali.
const lerTagsDeFormulario = {
  name: 'ler-tags-de-formulario',
  analyzePhase({ ts, node, moduleDoc }) {
    if (node.kind !== ts.SyntaxKind.ClassDeclaration || !node.name) return;
    const tags = Object.fromEntries(
      ts.getJSDocTags(node).map((t) => [t.tagName.text, (typeof t.comment === 'string' ? t.comment : '').trim()]),
    );
    if (!tags.formValue && !tags.formEvent) return;
    const declaracao = moduleDoc.declarations?.find((d) => d.name === node.name.text);
    if (declaracao) declaracao.formulario = { valor: tags.formValue || undefined, evento: tags.formEvent || undefined };
  },
};

export default {
  plugins: [alinharPadroesHerdados, lerTagsDeFormulario],
  globs: ['src/button/botao-base.ts', 'src/button/button.ts', 'src/heading/heading.ts', 'src/icon-button/icon-button.ts', 'src/icon/icon.ts', 'src/link/link.ts', 'src/text/text.ts', 'src/campo/campo-base.ts', 'src/campo/campo-validavel.ts', 'src/campo/campo-marcavel.ts', 'src/campo/campo-de-texto.ts', 'src/text-input/text-input.ts', 'src/password-input/password-input.ts', 'src/checkbox/checkbox.ts', 'src/switch/switch.ts', 'src/chip/chip.ts', 'src/badge/badge.ts', 'src/progress/progress.ts', 'src/skeleton/skeleton.ts', 'src/box/box.ts', 'src/surface/surface.ts', 'src/stack/stack.ts', 'src/grid/grid.ts', 'src/grid/grid-item.ts', 'src/container/container.ts', 'src/radio/radio.ts', 'src/radio-group/radio-group.ts', 'src/checkbox-group/checkbox-group.ts'],
  outdir: 'dist',
  litelement: true,
  dev: false,
};
