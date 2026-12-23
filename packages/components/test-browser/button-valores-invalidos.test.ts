import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/button.js';
import type { TgButton } from '../src/button.js';

const criados: HTMLElement[] = [];
function criar(): TgButton {
  const botao = document.createElement('tg-button') as TgButton;
  botao.label = 'Salvar';
  document.body.append(botao);
  criados.push(botao);
  return botao;
}
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

// HIST-23 (cobertura de ramos): valor inválido atribuído por propriedade passa pela mesma validação do atributo.
describe('valor inválido por propriedade cai no padrão e avisa', () => {
  const casos = [
    { propriedade: 'color', invalido: 'danger', padrao: 'primary' },
    { propriedade: 'variant', invalido: 'danger', padrao: 'filled' },
    { propriedade: 'size', invalido: 'xl', padrao: 'md' },
    { propriedade: 'type', invalido: 'link', padrao: 'button' },
  ] as const;

  for (const { propriedade, invalido, padrao } of casos) {
    it(`${propriedade}="${invalido}" vira "${padrao}"`, async () => {
      const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const botao = criar();
      await botao.updateComplete;
      (botao as unknown as Record<string, string>)[propriedade] = invalido;
      await botao.updateComplete;
      expect(botao[propriedade]).toBe(padrao);
      expect(aviso).toHaveBeenCalledWith(expect.stringContaining(`${propriedade}="${invalido}"`));
    });
  }
});
