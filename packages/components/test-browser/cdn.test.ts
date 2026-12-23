import { afterEach, describe, expect, it, vi } from 'vitest';

// O bundle é carregado como o navegador o faz num <script type="module">: por URL, sem passar pelo build do projeto.
const URL_BUNDLE = '/dist/tangerine.js';
const carregar = (versao: string) => import(/* @vite-ignore */ `${URL_BUNDLE}?v=${versao}`);

const criados: HTMLElement[] = [];
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('CT-21.02 bundle CDN no navegador', () => {
  it('importar o bundle registra tg-button e o Button renderiza', async () => {
    await carregar('1');
    expect(customElements.get('tg-button')).toBeDefined();
    const botao = document.createElement('tg-button') as HTMLElement & { updateComplete: Promise<boolean> };
    botao.setAttribute('label', 'Salvar');
    document.body.append(botao);
    criados.push(botao);
    await botao.updateComplete;
    const interno = botao.shadowRoot!.querySelector('button[part="base"]');
    expect(interno).not.toBeNull();
    expect(interno!.textContent!.trim()).toBe('Salvar');
  });

  it('importar de novo não registra outra vez e avisa no console', async () => {
    await carregar('1');
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const definida = customElements.get('tg-button');
    await carregar('2');
    expect(customElements.get('tg-button')).toBe(definida);
    expect(aviso).toHaveBeenCalledWith(expect.stringMatching(/\[tangerine\] <tg-button> já está registrado/));
  });
});
