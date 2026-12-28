// CT-34.09: a diretiva TgValueAccessor (DA-47c) no `<tg-radio-group>` com `formControl`, `ngModel` e `[(value)]`, em execução nos três motores. O elemento é o
// `<tg-radio-group>` de verdade; o teste escolhe pelo clique no `<tg-radio>`, como o mouse faz. O evento do grupo é o `change` (o do Text Input é o `input`).
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Importa o pacote compilado (dist, em compilação parcial), como o consumidor.
import { TgValueAccessor } from '../dist/index.js';

type Grupo = HTMLElement & { value: string; disabled: boolean; invalid: boolean; updateComplete: Promise<boolean> };

const OPCOES = `<tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio><tg-radio value="c">Empresa</tg-radio>`;

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `<tg-radio-group label="Plano" [formControl]="plano">${OPCOES}</tg-radio-group>`,
})
class ComControle {
  plano = new FormControl('a', { nonNullable: true, validators: [Validators.required] });
}

@Component({
  standalone: true,
  imports: [FormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-radio-group label="Plano" [(ngModel)]="plano">${OPCOES}</tg-radio-group>`,
})
class ComNgModel {
  plano = 'b';
}

@Component({
  standalone: true,
  imports: [TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-radio-group label="Plano" [(value)]="plano">${OPCOES}</tg-radio-group>`,
})
class SemForms {
  plano = 'a';
}

let fixture: ComponentFixture<unknown> | undefined;
afterEach(() => {
  fixture?.destroy();
  fixture = undefined;
});

async function montar<T>(tipo: new () => T): Promise<{ fixture: ComponentFixture<T>; grupo: Grupo; componente: T }> {
  const f = TestBed.createComponent(tipo);
  fixture = f;
  f.detectChanges();
  await f.whenStable();
  const grupo = f.nativeElement.querySelector('tg-radio-group') as Grupo;
  await grupo.updateComplete;
  return { fixture: f, grupo, componente: f.componentInstance };
}
/** Em zoneless, atribuir uma propriedade comum não marca o componente como sujo: marca e detecta, como o app faz depois de um evento. */
function atualizar(f: ComponentFixture<unknown>) {
  f.componentRef.injector.get(ChangeDetectorRef).markForCheck();
  f.detectChanges();
}
const radio = (g: Grupo, valor: string) => g.querySelector(`tg-radio[value="${valor}"]`) as HTMLElement;
const marcados = (g: Grupo) => [...g.querySelectorAll('tg-radio')].filter((r) => (r as HTMLElement & { checked: boolean }).checked).map((r) => (r as HTMLElement & { value: string }).value);

describe('HIST-34: diretiva TgValueAccessor no tg-radio-group (DA-47c)', () => {
  it('formControl: o valor do controle chega ao grupo e a escolha volta ao controle, com uma emissão por escolha', async () => {
    const { fixture, grupo, componente } = await montar(ComControle);
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['a']));
    const emissoes: string[] = [];
    componente.plano.valueChanges.subscribe((v) => emissoes.push(v));
    radio(grupo, 'c').click();
    expect(componente.plano.value).toBe('c');
    expect(emissoes).toEqual(['c']);
    componente.plano.setValue('b');
    fixture.detectChanges();
    await grupo.updateComplete;
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['b']));
  });

  it('formControl: desabilitar o controle desabilita o grupo', async () => {
    const { fixture, grupo, componente } = await montar(ComControle);
    componente.plano.disable();
    fixture.detectChanges();
    await grupo.updateComplete;
    expect(grupo.disabled).toBe(true);
  });

  it('ngModel: dois sentidos', async () => {
    const { fixture, grupo, componente } = await montar(ComNgModel);
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['b']));
    radio(grupo, 'a').click();
    expect(componente.plano).toBe('a');
    atualizar(fixture);
    componente.plano = 'c';
    atualizar(fixture);
    await fixture.whenStable();
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['c']));
  });

  it('[(value)] sem Forms: a saída valueChange atualiza o modelo e o modelo atualiza o grupo, uma vez por escolha', async () => {
    const { fixture, grupo, componente } = await montar(SemForms);
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['a']));
    radio(grupo, 'b').click();
    expect(componente.plano).toBe('b');
    atualizar(fixture);
    componente.plano = 'c';
    atualizar(fixture);
    await grupo.updateComplete;
    await vi.waitFor(() => expect(marcados(grupo)).toEqual(['c']));
  });
});
