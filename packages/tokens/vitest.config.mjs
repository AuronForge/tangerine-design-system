import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

// Testes de navegador (ADR-0016). Só Chromium até a E04, que acrescenta Firefox e WebKit.
export default defineConfig({
  // Folhas de exemplo compartilhadas (tema B) vivem em tools/fixtures, fora do pacote publicado.
  resolve: { alias: { 'tangerine-fixtures': fileURLToPath(new URL('../../tools/fixtures', import.meta.url)) } },
  server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  test: {
    // No CI, o resumo e as anotações dos testes de navegador aparecem no PR.
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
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
