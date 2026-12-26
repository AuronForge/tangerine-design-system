import nx from '@nx/eslint-plugin';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';

// Direção de dependência de arquitetura/08. App pode depender de qualquer pacote; pacote nunca depende de app.
export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  { ignores: ['**/dist', '**/node_modules', '**/.nx', '**/.astro', '**/public/exemplos/icones', '**/test/fixture-aot', 'apps/docs/exemplos-instalacao'] },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.mjs'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: false,
          allow: [],
          depConstraints: [
            { sourceTag: 'type:tokens', onlyDependOnLibsWithTags: [] },
            { sourceTag: 'type:icons', onlyDependOnLibsWithTags: [] },
            // DA-37: components lê tokens só em build (devDependency); o dist nunca importa tangerine-tokens (conferido em tools/verificar-pacotes.mjs).
            { sourceTag: 'type:components', onlyDependOnLibsWithTags: ['type:icons', 'type:tokens'] },
            { sourceTag: 'type:adapter', onlyDependOnLibsWithTags: ['type:components'] },
            { sourceTag: 'type:contract', onlyDependOnLibsWithTags: [] },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: ['type:tokens', 'type:icons', 'type:components', 'type:adapter', 'type:contract'],
            },
          ],
        },
      ],
    },
  },
  {
    // Dependência fantasma (hoisting do npm): todo import externo precisa estar no package.json do projeto (ADR-0002, risco T3).
    files: ['packages/**/*.ts', 'apps/**/*.ts', 'tools/contrato-playground/**/*.ts'],
    plugins: { 'import-x': importX },
    // Imports `./x.js` apontam para `./x.ts` (ESM com extensão): o resolvedor lê o tsconfig do projeto.
    settings: { 'import-x/resolver-next': [createTypeScriptImportResolver({ project: ['packages/*/tsconfig.json', 'apps/*/tsconfig.json', 'tools/*/tsconfig.json'] })] },
    rules: {
      'import-x/no-unresolved': ['error', { ignore: ['^astro:', '\\?inline$', '\\?url$', '^@auronforge/tangerine-(components|icons)(/|$)', '^@auronforge/tangerine-tokens/.+\\.css$'] }],
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: false, includeInternal: true }],
    },
  },
  {
    // Testes podem importar devDependencies (vitest).
    files: ['packages/**/test-browser/**/*.ts', 'packages/**/test/**/*.ts'],
    rules: { 'import-x/no-extraneous-dependencies': ['error', { devDependencies: true, includeInternal: true }] },
  },
  {
    files: ['**/package.json'],
    rules: {
      '@nx/dependency-checks': ['error', { ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs,ts}', '{projectRoot}/scripts/**', '{projectRoot}/test/**', '{projectRoot}/test-browser/**', '{projectRoot}/exemplos-instalacao/**', '{projectRoot}/vitest.config.mjs', '{projectRoot}/vite.config.mjs'], checkObsoleteDependencies: false }],
    },
    languageOptions: { parser: await import('jsonc-eslint-parser') },
  },
];
