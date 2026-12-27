import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Testes de execução das diretivas de formulário em navegador (HIST-32, DA-47c). Um motor por execução, escolhido por TG_MOTOR
// (chromium, firefox ou webkit), como no pacote components. As diretivas saem em compilação parcial; o JIT do compilador as liga aqui.
const MOTORES = ['chromium', 'firefox', 'webkit'];
const motor = process.env.TG_MOTOR ?? 'chromium';
if (!MOTORES.includes(motor)) throw new Error(`TG_MOTOR inválido: "${motor}". Use ${MOTORES.join(', ')}.`);

export default defineConfig({
  // O Angular em JIT lê os decoradores no formato `experimentalDecorators` (o transformador do Vite é o oxc).
  oxc: { decorator: { legacy: true, emitDecoratorMetadata: false }, typescript: { useDefineForClassFields: false } },
  test: {
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    include: ['test-browser/**/*.test.ts'],
    setupFiles: ['test-browser/preparar.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(process.env.TG_CHROMIUM && motor === 'chromium' ? { launchOptions: { executablePath: process.env.TG_CHROMIUM } } : {}),
      instances: [{ browser: motor }],
    },
  },
});
