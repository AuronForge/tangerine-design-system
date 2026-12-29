// HIST-34: o TgRadioGroup no React (DA-47b, D2): controlado de verdade, não controlado, e um onInput e um onChange por escolha.
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgRadio, TgRadioGroup } from '../src/index.js';

type Grupo = HTMLElement & { value: string; updateComplete: Promise<boolean> };

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<Grupo> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelectorAll('tg-radio').length).toBe(3));
  const grupo = alvo.querySelector('tg-radio-group') as Grupo;
  await grupo.updateComplete;
  return grupo;
}
const opcoes = (
  <>
    <TgRadio value="a">Básico</TgRadio>
    <TgRadio value="b">Pro</TgRadio>
    <TgRadio value="c">Empresa</TgRadio>
  </>
);
const radio = (valor: string) => alvo!.querySelector(`tg-radio[value="${valor}"]`) as HTMLElement;
const marcados = () => [...alvo!.querySelectorAll('tg-radio')].filter((r) => (r as HTMLElement & { checked: boolean }).checked).map((r) => (r as HTMLElement & { value: string }).value);

function Controlado({ aceitar }: { aceitar: (novo: string, atual: string) => string }) {
  const [plano, definir] = useState('a');
  return (
    <>
      <TgRadioGroup label="Plano" value={plano} onInput={(e) => definir((atual) => aceitar(e.currentTarget.value, atual))}>
        {opcoes}
      </TgRadioGroup>
      <output data-estado>{plano}</output>
    </>
  );
}

describe('HIST-34 React controlado (D2)', () => {
  it('estado que muda: o grupo mostra o estado do React', async () => {
    const grupo = await montar(<Controlado aceitar={(novo) => novo} />);
    radio('c').click();
    await vi.waitFor(() => expect(alvo!.querySelector('[data-estado]')!.textContent).toBe('c'));
    expect(grupo.value).toBe('c');
    await vi.waitFor(() => expect(marcados()).toEqual(['c']));
  });

  it('estado que não muda: o grupo ignora a escolha e volta ao valor do estado', async () => {
    const grupo = await montar(<Controlado aceitar={(_novo, atual) => atual} />);
    radio('b').click();
    await vi.waitFor(() => expect(grupo.value).toBe('a'));
    await grupo.updateComplete;
    await vi.waitFor(() => expect(marcados()).toEqual(['a']));
  });

  it('não controlado: sem value, o grupo guarda a própria escolha', async () => {
    const grupo = await montar(<TgRadioGroup label="Plano">{opcoes}</TgRadioGroup>);
    radio('b').click();
    await grupo.updateComplete;
    expect(grupo.value).toBe('b');
  });

  it('uma escolha chama onInput uma vez e onChange uma vez', async () => {
    const aoInput = vi.fn();
    const aoMudar = vi.fn();
    const grupo = await montar(
      <TgRadioGroup label="Plano" onInput={aoInput} onChange={aoMudar}>
        {opcoes}
      </TgRadioGroup>,
    );
    radio('c').click();
    await grupo.updateComplete;
    expect([aoInput.mock.calls.length, aoMudar.mock.calls.length]).toEqual([1, 1]);
  });
});
