// HIST-35: o TgSwitch no React (DA-47b, D2): controlado de verdade, não controlado, e um onInput e um onChange por clique.
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgSwitch } from '../src/index.js';

type Interruptor = HTMLElement & { checked: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<Interruptor> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-switch')).not.toBeNull());
  const interruptor = alvo.querySelector('tg-switch') as Interruptor;
  await interruptor.updateComplete;
  return interruptor;
}
const interno = (c: Interruptor) => c.shadowRoot.querySelector('input') as HTMLInputElement;

function Controlada({ aplicar }: { aplicar: (novo: boolean, atual: boolean) => boolean }) {
  const [ligado, definir] = useState(false);
  return (
    <>
      <TgSwitch label="Notificações" checked={ligado} onInput={(e) => definir((atual) => aplicar(e.currentTarget.checked, atual))} />
      <output data-estado>{String(ligado)}</output>
    </>
  );
}

describe('HIST-35 React controlado (D2)', () => {
  it('estado que muda: o campo mostra o estado do React', async () => {
    const interruptor = await montar(<Controlada aplicar={(novo) => novo} />);
    interno(interruptor).click();
    await vi.waitFor(() => expect(alvo!.querySelector('[data-estado]')!.textContent).toBe('true'));
    expect(interruptor.checked).toBe(true);
    expect(interno(interruptor).checked).toBe(true);
  });

  it('estado que não muda: o campo ignora o clique e continua desligado', async () => {
    const interruptor = await montar(<Controlada aplicar={(_novo, atual) => atual} />);
    interno(interruptor).click();
    await vi.waitFor(() => expect(interruptor.checked).toBe(false));
    await interruptor.updateComplete;
    expect(interno(interruptor).checked).toBe(false);
  });

  it('não controlado: sem checked, o campo guarda o próprio estado', async () => {
    const interruptor = await montar(<TgSwitch label="Notificações" />);
    interno(interruptor).click();
    await interruptor.updateComplete;
    expect(interruptor.checked).toBe(true);
  });

  it('um clique chama onInput uma vez e onChange uma vez', async () => {
    const aoInput = vi.fn();
    const aoMudar = vi.fn();
    const interruptor = await montar(<TgSwitch label="Notificações" onInput={aoInput} onChange={aoMudar} />);
    interno(interruptor).click();
    await interruptor.updateComplete;
    expect([aoInput.mock.calls.length, aoMudar.mock.calls.length]).toEqual([1, 1]);
  });
});
