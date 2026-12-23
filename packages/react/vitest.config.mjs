import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Testes de componente em navegador (ADR-0016). Só Chromium até a HIST-23, que acrescenta Firefox e WebKit.
export default defineConfig({
  test: {
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    include: ['test-browser/**/*.test.tsx'],
    browser: {
      enabled: true,
      headless: true,
      // TG_CHROMIUM permite apontar para um Chromium já instalado (útil em máquinas sem `playwright install`).
      provider: playwright(process.env.TG_CHROMIUM ? { launchOptions: { executablePath: process.env.TG_CHROMIUM } } : {}),
      instances: [{ browser: 'chromium' }],
    },
  },
});
