import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/web-components-vite';

// Folha do tema B (HIST-10): material de teste do pacote de tokens, usada aqui só como exemplo de playground.
// Lida no build e injetada por `define`, sem importar arquivo de outro projeto (fronteiras do Nx).
const temaB = readFileSync(fileURLToPath(new URL('../../../packages/tokens/test/fixtures/tema-b.css', import.meta.url)), 'utf8');

const config: StorybookConfig = {
  framework: '@storybook/web-components-vite',
  stories: ['../src/**/*.stories.ts'],
  addons: [],
  core: { disableTelemetry: true },
  viteFinal: (configuracao) => ({ ...configuracao, define: { ...configuracao.define, __TEMA_B_CSS__: JSON.stringify(temaB) } }),
};

export default config;
