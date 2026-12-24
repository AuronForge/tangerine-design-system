import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgButton } from '../src/index.js';

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<HTMLElement> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-button')).not.toBeNull());
  const botao = alvo.querySelector('tg-button') as HTMLElement & { updateComplete: Promise<boolean> };
  await botao.updateComplete;
  return botao;
}

describe('CT-20.02 adaptador React no navegador', () => {
  it('repassa as propriedades do manifesto ao elemento', async () => {
    const botao = (await montar(
      <TgButton color="secondary" variant="outlined" size="lg" type="submit" disabled label="Salvar" accessibleLabel="Salvar tudo" accessibleDescription="Envia" />,
    )) as any;
    expect([botao.color, botao.variant]).toEqual(['secondary', 'outlined']);
    expect(botao.size).toBe('lg');
    expect(botao.type).toBe('submit');
    expect(botao.disabled).toBe(true);
    expect(botao.label).toBe('Salvar');
    expect(botao.accessibleLabel).toBe('Salvar tudo');
    expect(botao.accessibleDescription).toBe('Envia');
  });
  it('atualiza as propriedades quando o React re-renderiza', async () => {
    const botao = (await montar(<TgButton color="primary" label="A" />)) as any;
    raiz!.render(<TgButton color="tertiary" label="B" />);
    await vi.waitFor(() => expect(botao.color).toBe('tertiary'));
    expect(botao.label).toBe('B');
  });
  it('o click é o nativo: onClick do React recebe o evento click, sem evento customizado', async () => {
    const aoClicar = vi.fn();
    const botao = await montar(<TgButton label="Ok" onClick={aoClicar} />);
    botao.click();
    expect(aoClicar).toHaveBeenCalledTimes(1);
    expect(aoClicar.mock.calls[0]![0].type).toBe('click');
  });
  it('children viram o conteúdo do slot', async () => {
    const botao = await montar(<TgButton>Texto no slot</TgButton>);
    expect(botao.textContent).toBe('Texto no slot');
  });
});
