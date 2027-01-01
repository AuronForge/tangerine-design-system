// HIST-55: o TgCheckboxGroup no React (DA-47b, DA-54e): controlado com lista e um onInput e um onChange por ação, na filha e na caixa pai.
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgCheckbox, TgCheckboxGroup } from '../src/index.js';

type Grupo = HTMLElement & { value: string[]; updateComplete: Promise<boolean> };
type Caixa = HTMLElement & { checked: boolean; value: string; updateComplete: Promise<boolean> };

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
  await vi.waitFor(() => expect(alvo!.querySelectorAll('tg-checkbox').length).toBe(3));
  const grupo = alvo.querySelector('tg-checkbox-group') as Grupo;
  await grupo.updateComplete;
  await Promise.all([...grupo.querySelectorAll<Caixa>('tg-checkbox')].map((c) => c.updateComplete));
  return grupo;
}
const caixas = (
  <>
    <TgCheckbox value="a" label="Esporte" />
    <TgCheckbox value="b" label="Música" />
    <TgCheckbox value="c" label="Cinema" />
  </>
);
const clicar = (valor: string) => [...alvo!.querySelectorAll<Caixa>('tg-checkbox')].find((c) => c.value === valor)!.shadowRoot!.querySelector('input')!.click();
const clicarNaPai = (g: Grupo) => g.shadowRoot!.querySelector('tg-checkbox')!.shadowRoot!.querySelector('input')!.click();
const marcados = () => [...alvo!.querySelectorAll<Caixa>('tg-checkbox')].filter((c) => c.checked).map((c) => c.value);

describe('HIST-55 React', () => {
  it('um onInput e um onChange por clique, na filha e na caixa pai', async () => {
    const aoInput = vi.fn();
    const aoMudar = vi.fn();
    const grupo = await montar(
      <TgCheckboxGroup label="Interesses" selectAll onInput={aoInput} onChange={aoMudar}>
        {caixas}
      </TgCheckboxGroup>,
    );
    clicar('b');
    expect([aoInput.mock.calls.length, aoMudar.mock.calls.length, grupo.value]).toEqual([1, 1, ['b']]);
    await grupo.updateComplete;
    clicarNaPai(grupo);
    expect([aoInput.mock.calls.length, aoMudar.mock.calls.length, grupo.value]).toEqual([2, 2, ['a', 'b', 'c']]);
  });

  it('controlado: mostra o estado do React, e volta a ele quando o estado não muda', async () => {
    function Controlado({ travado }: { travado: boolean }) {
      const [interesses, definir] = useState(['a']);
      return (
        <>
          <TgCheckboxGroup label="Interesses" value={interesses} onChange={(e) => !travado && definir(e.currentTarget.value)}>
            {caixas}
          </TgCheckboxGroup>
          <output data-estado>{interesses.join()}</output>
        </>
      );
    }
    const grupo = await montar(<Controlado travado={false} />);
    await vi.waitFor(() => expect(marcados()).toEqual(['a']));
    clicar('c');
    await vi.waitFor(() => expect(alvo!.querySelector('[data-estado]')!.textContent).toBe('a,c'));
    expect(grupo.value).toEqual(['a', 'c']);
    raiz!.unmount();
    alvo!.remove();
    await montar(<Controlado travado />);
    await vi.waitFor(() => expect(marcados()).toEqual(['a']));
    clicar('c');
    await vi.waitFor(() => expect(marcados()).toEqual(['a']));
  });
});
