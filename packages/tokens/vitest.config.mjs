import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

// Testes de navegador (ADR-0016). Só Chromium até a E04, que acrescenta Firefox e WebKit.
export default defineConfig({
  test: {
    include: ['test-browser/**/*.test.mjs'],
    browser: {
      enabled: true,
      headless: true,
      // TG_CHROMIUM permite apontar para um Chromium já instalado (útil em máquinas sem `playwright install`).
      provider: playwright(process.env.TG_CHROMIUM ? { launchOptions: { executablePath: process.env.TG_CHROMIUM } } : {}),
      instances: [{ browser: 'chromium' }],
    },
  },
});
