import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/button.js';
import { TgButton } from '../src/button.js';
import type { TgButtonColor, TgButtonSize, TgButtonType, TgButtonVariant } from '../src/button.js';
import { TgButton as TgButtonDoAgregado } from '../src/index.js';
import type { TgButtonColor as ColorDoAgregado, TgButtonSize as SizeDoAgregado, TgButtonType as TypeDoAgregado, TgButtonVariant as VariantDoAgregado } from '../src/index.js';

const criados: HTMLElement[] = [];
function criar(html: string): TgButton {
  const contêiner = document.createElement('div');
  contêiner.innerHTML = html;
  document.body.append(contêiner);
  criados.push(contêiner);
  return contêiner.firstElementChild as TgButton;
}
afterEach(() => {
  criados.splice(0).forEach((c) => c.remove());
  vi.restoreAllMocks();
});

describe('CT-17.01 registro, Shadow DOM e foco', () => {
  it('a tag tg-button é a classe TgButton, com shadow root aberto e delegatesFocus', async () => {
    const botao = criar('<tg-button></tg-button>');
    await botao.updateComplete;
    expect(customElements.get('tg-button')).toBe(TgButton);
    expect(botao.shadowRoot?.mode).toBe('open');
    expect(botao.shadowRoot?.delegatesFocus).toBe(true);
  });

  it('registrar de novo avisa e não redefine', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { registrar } = await import('../src/registro.js');
    registrar('tg-button', class extends HTMLElement {});
    expect(customElements.get('tg-button')).toBe(TgButton);
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining('[tangerine]'));
  });
});

describe('CT-17.02 propriedades, padrões e reflexão', () => {
  it('padrões do contrato', async () => {
    const botao = criar('<tg-button></tg-button>');
    await botao.updateComplete;
    expect(botao.color).toBe('primary');
    expect(botao.variant).toBe('filled');
    expect(botao.size).toBe('md');
    expect(botao.type).toBe('button');
    expect(botao.disabled).toBe(false);
    expect(botao.label).toBe('');
    expect(botao.accessibleLabel).toBe('');
    expect(botao.accessibleDescription).toBe('');
    expect(botao.shadowRoot?.querySelector('button')?.getAttribute('type')).toBe('button');
  });

  it('todas as propriedades são refletidas em atributo', async () => {
    const botao = criar('<tg-button></tg-button>');
    botao.color = 'tertiary';
    botao.variant = 'text';
    botao.size = 'lg';
    botao.type = 'submit';
    botao.disabled = true;
    botao.label = 'Salvar';
    botao.accessibleLabel = 'Salvar cadastro';
    botao.accessibleDescription = 'Grava as alterações';
    await botao.updateComplete;
    expect(botao.getAttribute('color')).toBe('tertiary');
    expect(botao.getAttribute('variant')).toBe('text');
    expect(botao.getAttribute('size')).toBe('lg');
    expect(botao.getAttribute('type')).toBe('submit');
    expect(botao.hasAttribute('disabled')).toBe(true);
    expect(botao.getAttribute('label')).toBe('Salvar');
    expect(botao.getAttribute('accessible-label')).toBe('Salvar cadastro');
    expect(botao.getAttribute('accessible-description')).toBe('Grava as alterações');
  });

  it('os atributos do HTML chegam às propriedades', async () => {
    const botao = criar('<tg-button color="secondary" variant="outlined" size="sm" type="reset" disabled accessible-label="x"></tg-button>');
    await botao.updateComplete;
    expect([botao.color, botao.variant, botao.size, botao.type, botao.disabled, botao.accessibleLabel]).toEqual(['secondary', 'outlined', 'sm', 'reset', true, 'x']);
  });
});

describe('CT-17.03 valor inválido', () => {
  it('atributo inválido cai no padrão e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const botao = criar('<tg-button color="rosa" variant="gigante" size="xl" type="enviar" label="Ok"></tg-button>');
    await botao.updateComplete;
    expect([botao.color, botao.variant, botao.size, botao.type]).toEqual(['primary', 'filled', 'md', 'button']);
    expect(aviso).toHaveBeenCalledTimes(4);
    expect(aviso.mock.calls.every(([m]) => String(m).startsWith('[tangerine]'))).toBe(true);
  });

  it('propriedade inválida também cai no padrão e avisa', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const botao = criar('<tg-button></tg-button>');
    await botao.updateComplete;
    (botao as unknown as { variant: string; color: string }).variant = 'outro';
    (botao as unknown as { variant: string; color: string }).color = 'rosa';
    await botao.updateComplete;
    expect(botao.variant).toBe('filled');
    expect(botao.getAttribute('variant')).toBe('filled');
    expect(botao.color).toBe('primary');
    expect(aviso).toHaveBeenCalled();
  });
});

describe('CT-17.04 slot e label', () => {
  it('o slot vence a propriedade label; sem slot, aparece o label', async () => {
    const comSlot = criar('<tg-button label="Do label">Do slot</tg-button>');
    const semSlot = criar('<tg-button label="Do label"></tg-button>');
    await Promise.all([comSlot.updateComplete, semSlot.updateComplete]);
    const rotulo = (b: TgButton) => {
      const slot = b.shadowRoot!.querySelector('slot')!;
      const atribuidos = slot.assignedNodes({ flatten: true });
      return (atribuidos.length ? atribuidos : [...slot.childNodes]).map((n) => n.textContent).join('');
    };
    expect(rotulo(comSlot)).toBe('Do slot');
    expect(rotulo(semSlot)).toBe('Do label');
  });
});

describe('CT-17.05 parts', () => {
  it('só base (o button nativo) e label (o span do slot), sem part de estado', async () => {
    const botao = criar('<tg-button>Ok</tg-button>');
    await botao.updateComplete;
    const partes = [...botao.shadowRoot!.querySelectorAll('[part]')].map((e) => [e.getAttribute('part'), e.tagName]);
    expect(partes).toEqual([['base', 'BUTTON'], ['label', 'SPAN']]);
  });
});

describe('CT-17.09 sem métodos próprios', () => {
  it('foco chega ao botão interno por focus() e blur() nativos', async () => {
    const botao = criar('<tg-button>Ok</tg-button>');
    await botao.updateComplete;
    botao.focus();
    expect(botao.shadowRoot!.activeElement?.tagName).toBe('BUTTON');
    botao.blur();
    expect(botao.shadowRoot!.activeElement).toBeNull();
    const proprios = Object.getOwnPropertyNames(TgButton.prototype).filter((n) => !['constructor', 'render', 'willUpdate', 'updated', 'connectedCallback', 'disconnectedCallback', 'formDisabledCallback'].includes(n) && typeof (TgButton.prototype as never)[n] === 'function');
    expect(proprios).toEqual([]);
  });
});

describe('CT-17.16 nome e descrição acessíveis no botão interno', () => {
  it('accessibleLabel vira aria-label do button interno; vazio não coloca atributo', async () => {
    const botao = criar('<tg-button>Salvar</tg-button>');
    await botao.updateComplete;
    const interno = () => botao.shadowRoot!.querySelector('button')!;
    expect(interno().hasAttribute('aria-label')).toBe(false);
    botao.accessibleLabel = 'Salvar cadastro';
    await botao.updateComplete;
    expect(interno().getAttribute('aria-label')).toBe('Salvar cadastro');
    botao.accessibleLabel = '';
    await botao.updateComplete;
    expect(interno().hasAttribute('aria-label')).toBe(false);
  });

  it('accessibleDescription cria um elemento hidden ligado por aria-describedby (a descrição continua calculada), só enquanto preenchido', async () => {
    const botao = criar('<tg-button accessible-description="Grava as alterações">Salvar</tg-button>');
    await botao.updateComplete;
    const raiz = botao.shadowRoot!;
    const interno = raiz.querySelector('button')!;
    const id = interno.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    const descricao = raiz.getElementById(id!)!;
    expect(descricao.textContent).toBe('Grava as alterações');
    // `hidden` tira o texto da árvore de leitura; o aria-describedby ainda o usa para calcular a descrição.
    expect(descricao.hasAttribute('hidden')).toBe(true);
    expect(descricao.className).toBe('');
    botao.accessibleDescription = '';
    await botao.updateComplete;
    expect(raiz.querySelector('button')!.hasAttribute('aria-describedby')).toBe(false);
    expect(raiz.getElementById(id!)).toBeNull();
  });
});

describe('CT-17.16 ícone no slot com accessibleLabel', () => {
  it('o botão interno leva o nome "Fechar" e não há aviso de nome vazio', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const botao = criar(
      '<tg-button accessible-label="Fechar"><svg viewBox="0 0 8 8" width="8" height="8" aria-hidden="true"><path d="M0 0L8 8"/></svg></tg-button>',
    );
    await botao.updateComplete;
    await new Promise((resolver) => requestAnimationFrame(() => resolver(undefined)));
    expect(botao.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Fechar');
    expect(botao.querySelector('svg')).not.toBeNull();
    expect(aviso).not.toHaveBeenCalled();
  });
});

describe('CT-17.13 exportações', () => {
  it('TgButton sai de button.js e do agregado (a mesma classe)', () => {
    expect(TgButton).toBe(TgButtonDoAgregado);
  });

  it('os tipos TgButtonColor, TgButtonVariant, TgButtonSize e TgButtonType existem nos dois caminhos', () => {
    // Conferido na compilação (nx typecheck): um valor fora da união não compila.
    const cor: TgButtonColor & ColorDoAgregado = 'tertiary';
    const variante: TgButtonVariant & VariantDoAgregado = 'text';
    const tamanho: TgButtonSize & SizeDoAgregado = 'lg';
    const tipo: TgButtonType & TypeDoAgregado = 'reset';
    expect([cor, variante, tamanho, tipo]).toEqual(['tertiary', 'text', 'lg', 'reset']);
  });
});
