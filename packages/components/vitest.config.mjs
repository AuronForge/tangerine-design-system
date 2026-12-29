import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Testes de componente em navegador (ADR-0016). Um motor por execução, escolhido por TG_MOTOR (chromium, firefox ou webkit),
// para o CI rodar um job por motor em paralelo (HIST-23). Sem TG_MOTOR, roda só Chromium (uso local).
const MOTORES = ['chromium', 'firefox', 'webkit'];
const motor = process.env.TG_MOTOR ?? 'chromium';
if (!MOTORES.includes(motor)) throw new Error(`TG_MOTOR inválido: "${motor}". Use ${MOTORES.join(', ')}.`);

// Cobertura só no Chromium: a medida por motor não é comparável. Piso de 90% (DA-29); abaixo disso a execução falha.
const comCobertura = motor === 'chromium' && process.env.TG_SEM_COBERTURA !== '1';

export default defineConfig({
  // Folhas de exemplo compartilhadas (tema B) vivem em tools/fixtures, fora do pacote publicado.
  // O teste roda no navegador, onde `process.env` não existe: a flag da regressão visual chega por `define`.
  define: { 'import.meta.env.TG_VISUAL': JSON.stringify(process.env.TG_VISUAL ?? '') },
  resolve: { alias: { 'tangerine-fixtures': fileURLToPath(new URL('../../tools/fixtures', import.meta.url)) } },
  server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  test: {
    // Os testes visuais dividem o ponteiro da página: com os arquivos em paralelo, o hover de um aparece na captura de outro. No job visual (TG_VISUAL=1)
    // os arquivos rodam um de cada vez; os outros jobs e os testes comuns continuam em paralelo.
    fileParallelism: process.env.TG_VISUAL !== '1',
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    include: ['test-browser/**/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      // TG_CHROMIUM permite apontar para um Chromium já instalado (útil em máquinas sem `playwright install`); só vale para o Chromium.
      provider: playwright(process.env.TG_CHROMIUM && motor === 'chromium' ? { launchOptions: { executablePath: process.env.TG_CHROMIUM } } : {}),
      instances: [{ browser: motor }],
      // Comandos que rodam no Node e controlam a página: o teste chama `commands.coresForcadas(true)` para emular `forced-colors: active`.
      commands: {
        coresForcadas: async (contexto, ativo) => contexto.page.emulateMedia({ forcedColors: ativo ? 'active' : 'none' }),
        // `commands.movimentoReduzido(true)` emula `prefers-reduced-motion: reduce`; com `false`, volta a `no-preference`.
        movimentoReduzido: async (contexto, ativo) => contexto.page.emulateMedia({ reducedMotion: ativo ? 'reduce' : 'no-preference' }),
      },
    },
    coverage: {
      enabled: comCobertura,
      provider: 'v8',
      include: ['src/**/*.ts'],
      reporter: ['text-summary', 'lcovonly'],
      thresholds: { lines: 90, branches: 90 },
    },
  },
});
