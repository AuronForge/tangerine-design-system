import nx from '@nx/eslint-plugin';

// Direção de dependência de arquitetura/08. App pode depender de qualquer pacote; pacote nunca depende de app.
export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  { ignores: ['**/dist', '**/node_modules', '**/.nx'] },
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
            { sourceTag: 'type:components', onlyDependOnLibsWithTags: ['type:icons'] },
            { sourceTag: 'type:adapter', onlyDependOnLibsWithTags: ['type:components'] },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: ['type:tokens', 'type:icons', 'type:components', 'type:adapter'],
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/package.json'],
    rules: {
      '@nx/dependency-checks': ['error', { ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs,ts}'], checkObsoleteDependencies: false }],
    },
    languageOptions: { parser: await import('jsonc-eslint-parser') },
  },
];
