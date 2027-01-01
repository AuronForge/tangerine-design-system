// HIST-55: a diretiva TgValueAccessor no `<tg-checkbox-group>` com `formControl` de `string[]` e `[(value)]`, e um `input` e um `change` por ação (DA-54e).
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Importa o pacote compilado (dist, em compilação parcial), como o consumidor.
import { TgValueAccessor } from '../dist/index.js';

type Grupo = HTMLElement & { value: string[]; updateComplete: Promise<boolean> };
type Caixa = HTMLElement & { checked: boolean; value: string };

const CAIXAS = `<tg-checkbox value="a" label="Esporte"></tg-checkbox><tg-checkbox value="b" label="Música"></tg-checkbox>`;

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-checkbox-group label="Interesses" select-all [formControl]="interesses" (input)="entradas = entradas + 1" (change)="mudancas = mudancas + 1">${CAIXAS}</tg-checkbox-group>`,
})
class ComControle {
  interesses = new FormControl<string[]>(['a'], { nonNullable: true });
  entradas = 0;
  mudancas = 0;
}

let fixture: ComponentFixture<ComControle> | undefined;
afterEach(() => {
  fixture?.destroy();
  fixture = undefined;
});

const marcados = (g: Grupo) => [...g.querySelectorAll<Caixa>('tg-checkbox')].filter((c) => c.checked).map((c) => c.value);
const interno = (el: Element) => el.shadowRoot!.querySelector('input') as HTMLInputElement;

describe('HIST-55: diretiva TgValueAccessor no tg-checkbox-group', () => {
  it('formControl com string[]: vai e volta, com uma emissão, um input e um change por ação', async () => {
    const f = TestBed.createComponent(ComControle);
    fixture = f;
    f.detectChanges();
    await f.whenStable();
    const grupo = f.nativeElement.querySelector('tg-checkbox-group') as Grupo;
    const componente = f.componentInstance;
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['a']));
    const emissoes: string[][] = [];
    componente.interesses.valueChanges.subscribe((v) => emissoes.push(v));

    interno(grupo.querySelector('tg-checkbox[value="b"]')!).click();
    expect([componente.interesses.value, emissoes.length, componente.entradas, componente.mudancas]).toEqual([['a', 'b'], 1, 1, 1]);

    await grupo.updateComplete;
    interno(grupo.shadowRoot!.querySelector('tg-checkbox')!).click();
    expect([componente.interesses.value, emissoes.length, componente.entradas, componente.mudancas]).toEqual([[], 2, 2, 2]);

    componente.interesses.setValue(['b']);
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['b']));
  });
});
