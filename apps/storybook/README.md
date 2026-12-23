# storybook

Playground do Tangerine (Storybook 10, Vite e web components; ADR-0014).

## Contrato com a documentação

Os globais `theme` (`a`, `b`), `mode` (`light`, `dark`) e `locale` (`pt`, `en`, `es`, padrão `pt`) são o contrato com a
documentação. O link "Abrir no playground" os envia por URL: `?globals=locale:es;theme:b;mode:dark`. Renomear qualquer um é quebra.
O decorator em `.storybook/preview.ts` aplica o idioma em `lang` e o modo em `data-tg-mode` do `<html>` da story,
e o tema B com a folha de exemplo de `packages/tokens/test/fixtures/tema-b.css`.

A interface do Storybook, os nomes das stories e as descrições ficam em inglês (DA-33).

## Comandos

- `npx nx run storybook:build`: gera `dist/`.
- `npx nx run storybook:test`: contrato dos globais e conteúdo do build.
- Para ver localmente: `npx storybook dev -p 6006` dentro de `apps/storybook` (precisa do `build` dos pacotes antes).
