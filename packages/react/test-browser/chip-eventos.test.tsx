// HIST-39 (DA-49, pontes): o TgChip no React: onChange no modo de seleção e onRemove (tg-remove) no modo de remoção, uma vez por ação.
import React, { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TgChip } from '../src/index.js';

type Chip = HTMLElement & { selected: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

let raiz: Root | undefined;
let alvo: HTMLElement | undefined;
afterEach(() => {
  raiz?.unmount();
  alvo?.remove();
  raiz = alvo = undefined;
});
async function montar(elemento: React.ReactElement): Promise<void> {
  alvo = document.createElement('div');
  document.body.append(alvo);
  raiz = createRoot(alvo);
  raiz.render(elemento);
  await vi.waitFor(() => expect(alvo!.querySelector('tg-chip')).not.toBeNull());
  await Promise.all([...alvo.querySelectorAll<Chip>('tg-chip')].map((c) => c.updateComplete));
}

describe('HIST-39 TgChip no React', () => {
  it('onChange dispara uma vez por clique no modo de seleção, e selected é uma prop comum', async () => {
    const aoMudar = vi.fn((e: Event) => (e.currentTarget as Chip).selected);
    await montar(<TgChip label="Design" selectable onChange={aoMudar} />);
    const chip = alvo!.querySelector('tg-chip') as Chip;
    (chip.shadowRoot.querySelector('button') as HTMLButtonElement).click();
    await chip.updateComplete;
    expect(aoMudar).toHaveBeenCalledTimes(1);
    expect(aoMudar.mock.results[0]!.value).toBe(true);
    expect(chip.getAttribute('aria-pressed')).toBeNull();
    expect(chip.hasAttribute('selected')).toBe(true);
  });
  it('onRemove dispara uma vez por clique no botão de remoção, e a lista do produto remove o chip', async () => {
    function Lista() {
      const [itens, definir] = useState(['Design', 'Código']);
      return (
        <>
          {itens.map((i) => (
            <TgChip key={i} label={i} removable onRemove={() => definir((atuais) => atuais.filter((x) => x !== i))} />
          ))}
        </>
      );
    }
    await montar(<Lista />);
    const primeiro = alvo!.querySelector('tg-chip') as Chip;
    (primeiro.shadowRoot.querySelector('[part=remove]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(alvo!.querySelectorAll('tg-chip')).toHaveLength(1));
    expect(alvo!.querySelector('tg-chip')!.getAttribute('label')).toBe('Código');
  });
});
