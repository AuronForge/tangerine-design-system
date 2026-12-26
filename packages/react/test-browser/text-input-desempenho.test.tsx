// HIST-32, DA-47b (seção 6 do contrato): custo do campo controlado. Mede N digitações seguidas no <input> interno (valor novo e evento
// `input` composed, como o teclado faz) e confere o tempo até o último valor do TgTextInput controlado (o do não controlado entra só como referência no registro).
// Se o limite for ultrapassado, o caso volta ao Mantenedor (não se muda o componente por conta própria).
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgTextInput } from '../src/index.js';

type Campo = HTMLElement & { value: string; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

const DIGITACOES = 300;
// Limite: até 2 ms por digitação no campo controlado (600 ms para 300). O não controlado custa ~0,03 ms por tecla e o controlado ~0,2 ms
// (medido no Chromium), então a razão entre os dois não serve de limite (divide por quase zero); vale o custo absoluto por tecla.
const MS_POR_DIGITACAO = 2;
const TETO_MS = DIGITACOES * MS_POR_DIGITACAO;

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<Campo> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-text-input')).not.toBeNull());
  const campo = alvo.querySelector('tg-text-input') as Campo;
  await campo.updateComplete;
  return campo;
}
function Controlado() {
  const [valor, definir] = useState('');
  return <TgTextInput label="Nome" value={valor} onInput={(e) => definir(e.currentTarget.value)} />;
}
/** N teclas seguidas, cada uma como o navegador faz: o `<input>` muda e dispara `input` (bubbles e composed). Devolve o tempo até o último valor. */
async function digitar(campo: Campo): Promise<number> {
  const interno = campo.shadowRoot.querySelector('input')!;
  const inicio = performance.now();
  for (let i = 0; i < DIGITACOES; i++) {
    interno.value = interno.value + 'a';
    interno.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: 'a', inputType: 'insertText' }));
    // O `input` é discreto: o React renderiza o estado em microtarefa, e a verificação do campo roda logo depois. Ceder só microtarefas
    // mede o custo do código, e não o piso de 4 ms do `setTimeout` aninhado.
    await Promise.resolve();
    await Promise.resolve();
  }
  await vi.waitFor(() => expect(campo.value).toHaveLength(DIGITACOES));
  return performance.now() - inicio;
}

describe('DA-47b custo do campo controlado', () => {
  it(`${DIGITACOES} digitações: o controlado custa até ${MS_POR_DIGITACAO} ms por tecla (${TETO_MS} ms no total)`, async () => {
    // Aquecimento: a primeira montagem compila estilos e registra o elemento.
    await digitar(await montar(<TgTextInput label="Nome" />));
    raiz!.unmount();
    alvo!.remove();

    const naoControlado = await digitar(await montar(<TgTextInput label="Nome" />));
    raiz!.unmount();
    alvo!.remove();
    const controlado = await digitar(await montar(<Controlado />));

    // eslint-disable-next-line no-console
    console.log(`[desempenho] ${DIGITACOES} digitações: não controlado ${naoControlado.toFixed(0)} ms, controlado ${controlado.toFixed(0)} ms (${(controlado / naoControlado).toFixed(2)}x)`);
    expect(controlado).toBeLessThan(TETO_MS);
  });
});
