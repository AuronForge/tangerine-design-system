// Spike T7 da HIST-32 e teste permanente do React controlado (DA-47b, D2): campo que acompanha o estado, campo que o ignora,
// transformação, limite, não controlado, contagem de eventos e posição do cursor.
import React, { StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TgTextInput as TgTextInputElemento } from '@auronforge/tangerine-components';
import { TgTextInput } from '../src/index.js';

type Campo = HTMLElement & { value: string; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement, estrito = false): Promise<Campo> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(estrito ? <StrictMode>{elemento}</StrictMode> : elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-text-input')).not.toBeNull());
  const campo = alvo.querySelector('tg-text-input') as Campo;
  await campo.updateComplete;
  return campo;
}
const interno = (campo: Campo) => campo.shadowRoot.querySelector('input') as HTMLInputElement;
async function digitar(campo: Campo, texto: string) {
  campo.focus();
  await userEvent.keyboard(texto);
}

/** Campo controlado cujo `aoMudar` decide o que vira estado. */
function Controlado({ aoMudar, inicial = '', aoInput }: { aoMudar: (novo: string, atual: string) => string; inicial?: string; aoInput?: () => void }) {
  const [valor, definir] = useState(inicial);
  return (
    <>
      <TgTextInput
        label="Nome"
        value={valor}
        onInput={(e) => {
          aoInput?.();
          definir((atual) => aoMudar(e.currentTarget.value, atual));
        }}
      />
      <output data-estado>{valor}</output>
    </>
  );
}

describe('T7 React controlado (D2)', () => {
  it('estado que muda: o campo mostra o estado, sem duplicar nem perder tecla', async () => {
    const campo = await montar(<Controlado aoMudar={(novo) => novo} />);
    await digitar(campo, 'abc');
    expect(campo.value).toBe('abc');
    expect(interno(campo).value).toBe('abc');
    expect(alvo!.querySelector('[data-estado]')!.textContent).toBe('abc');
  });

  it('estado que não muda: o campo ignora a digitação e continua mostrando o estado', async () => {
    const campo = await montar(<Controlado inicial="fixo" aoMudar={(_novo, atual) => atual} />);
    await digitar(campo, 'xyz');
    await vi.waitFor(() => expect(interno(campo).value).toBe('fixo'));
    expect(campo.value).toBe('fixo');
  });

  it('estado transformado (caixa alta): o campo mostra o estado transformado', async () => {
    const campo = await montar(<Controlado aoMudar={(novo) => novo.toUpperCase()} />);
    await digitar(campo, 'abc');
    expect(campo.value).toBe('ABC');
    expect(interno(campo).value).toBe('ABC');
  });

  it('estado com limite: a quarta tecla é recusada e o campo volta ao estado', async () => {
    const campo = await montar(<Controlado aoMudar={(novo, atual) => (novo.length > 3 ? atual : novo)} />);
    await digitar(campo, 'abcd');
    await vi.waitFor(() => expect(interno(campo).value).toBe('abc'));
    expect(campo.value).toBe('abc');
  });

  it('não controlado (sem value): nada é reaplicado', async () => {
    const campo = await montar(<TgTextInput label="Nome" />);
    await digitar(campo, 'abc');
    await new Promise((r) => setTimeout(r, 30));
    expect(campo.value).toBe('abc');
  });

  it('o cursor não pula quando o estado acompanha a digitação no meio do texto', async () => {
    const campo = await montar(<Controlado inicial="ac" aoMudar={(novo) => novo} />);
    campo.focus();
    await userEvent.keyboard('{End}{ArrowLeft}b');
    expect(campo.value).toBe('abc');
    expect(interno(campo).selectionStart).toBe(2);
    await userEvent.keyboard('X');
    expect(campo.value).toBe('abXc');
  });

  it('um onInput por tecla e um onChange na confirmação (D1)', async () => {
    const aoInput = vi.fn();
    const aoChange = vi.fn();
    const campo = await montar(<TgTextInput label="Nome" onInput={aoInput} onChange={aoChange} />);
    await digitar(campo, 'abc');
    expect(aoInput).toHaveBeenCalledTimes(3);
    expect(aoChange).toHaveBeenCalledTimes(0);
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(aoChange).toHaveBeenCalledTimes(1);
    expect(aoChange.mock.calls[0]![0].type).toBe('change');
  });

  it('em StrictMode o evento também chega uma vez por tecla', async () => {
    const contagem = vi.fn();
    const campo = await montar(<Controlado aoMudar={(novo) => novo} aoInput={contagem} />, true);
    await digitar(campo, 'ab');
    expect(contagem).toHaveBeenCalledTimes(2);
    expect(campo.value).toBe('ab');
  });

  it('mudança do estado por código (reset do produto) reflete no campo', async () => {
    function Com() {
      const [v, d] = useState('a');
      return (
        <>
          <TgTextInput label="Nome" value={v} onInput={(e) => d(e.currentTarget.value)} />
          <button onClick={() => d('')}>limpar</button>
        </>
      );
    }
    const campo = await montar(<Com />);
    campo.focus();
    await userEvent.keyboard('{End}b');
    expect(campo.value).toBe('ab');
    (alvo!.querySelector('button') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(campo.value).toBe(''));
  });

  it('o ref do produto recebe o elemento', async () => {
    const ref = React.createRef<TgTextInputElemento>();
    const campo = await montar(<TgTextInput label="Nome" ref={ref} />);
    expect(ref.current).toBe(campo);
  });
});
