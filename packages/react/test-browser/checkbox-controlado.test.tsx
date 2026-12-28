// HIST-33: o TgCheckbox no React (DA-47b, D2): controlado de verdade, não controlado, e um onInput e um onChange por clique.
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgCheckbox } from '../src/index.js';

type Caixa = HTMLElement & { checked: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<Caixa> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-checkbox')).not.toBeNull());
  const caixa = alvo.querySelector('tg-checkbox') as Caixa;
  await caixa.updateComplete;
  return caixa;
}
const interno = (c: Caixa) => c.shadowRoot.querySelector('input') as HTMLInputElement;

function Controlada({ aceitar }: { aceitar: (novo: boolean, atual: boolean) => boolean }) {
  const [marcado, definir] = useState(false);
  return (
    <>
      <TgCheckbox label="Aceito" checked={marcado} onInput={(e) => definir((atual) => aceitar(e.currentTarget.checked, atual))} />
      <output data-estado>{String(marcado)}</output>
    </>
  );
}

describe('HIST-33 React controlado (D2)', () => {
  it('estado que muda: o campo mostra o estado do React', async () => {
    const caixa = await montar(<Controlada aceitar={(novo) => novo} />);
    interno(caixa).click();
    await vi.waitFor(() => expect(alvo!.querySelector('[data-estado]')!.textContent).toBe('true'));
    expect(caixa.checked).toBe(true);
    expect(interno(caixa).checked).toBe(true);
  });

  it('estado que não muda: o campo ignora o clique e continua desmarcado', async () => {
    const caixa = await montar(<Controlada aceitar={(_novo, atual) => atual} />);
    interno(caixa).click();
    await vi.waitFor(() => expect(caixa.checked).toBe(false));
    await caixa.updateComplete;
    expect(interno(caixa).checked).toBe(false);
  });

  it('não controlado: sem checked, o campo guarda o próprio estado', async () => {
    const caixa = await montar(<TgCheckbox label="Aceito" />);
    interno(caixa).click();
    await caixa.updateComplete;
    expect(caixa.checked).toBe(true);
  });

  it('um clique chama onInput uma vez e onChange uma vez', async () => {
    const aoInput = vi.fn();
    const aoMudar = vi.fn();
    const caixa = await montar(<TgCheckbox label="Aceito" onInput={aoInput} onChange={aoMudar} />);
    interno(caixa).click();
    await caixa.updateComplete;
    expect([aoInput.mock.calls.length, aoMudar.mock.calls.length]).toEqual([1, 1]);
  });
});
