// CT-33.10: a diretiva TgCheckedAccessor (DA-47c) com `formControl`, `ngModel` e `[(checked)]`, em execução nos três motores. O elemento é o
// `<tg-checkbox>` de verdade; o teste alterna pelo `<input>` do shadow como o teclado e o mouse fazem.
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Importa o pacote compilado (dist, em compilação parcial), como o consumidor.
import { TgCheckedAccessor } from '../dist/index.js';

type Caixa = HTMLElement & { checked: boolean; disabled: boolean; invalid: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `<tg-checkbox label="Aceito" [formControl]="aceito"></tg-checkbox>`,
})
class ComControle {
  aceito = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
}

@Component({
  standalone: true,
  imports: [FormsModule, TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-checkbox label="Novidades" [(ngModel)]="novidades"></tg-checkbox>`,
})
class ComNgModel {
  novidades = true;
}

@Component({
  standalone: true,
  imports: [TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-checkbox label="Lembrar" [(checked)]="lembrar"></tg-checkbox>`,
})
class SemForms {
  lembrar = false;
}

let fixture: ComponentFixture<unknown> | undefined;
afterEach(() => {
  fixture?.destroy();
  fixture = undefined;
});

async function montar<T>(tipo: new () => T): Promise<{ fixture: ComponentFixture<T>; caixa: Caixa; componente: T }> {
  const f = TestBed.createComponent(tipo);
  fixture = f;
  f.detectChanges();
  await f.whenStable();
  const caixa = f.nativeElement.querySelector('tg-checkbox') as Caixa;
  await caixa.updateComplete;
  return { fixture: f, caixa, componente: f.componentInstance };
}
/**
 * Como no app: a detecção de mudanças roda depois do evento (o binding vê o valor novo) e, depois de um novo valor no modelo, o componente
 * é marcado como sujo (em zoneless, atribuir uma propriedade comum não o marca).
 */
function atualizar(f: ComponentFixture<unknown>) {
  f.componentRef.injector.get(ChangeDetectorRef).markForCheck();
  f.detectChanges();
}
const interno = (c: Caixa) => c.shadowRoot.querySelector('input') as HTMLInputElement;

describe('HIST-33: diretiva TgCheckedAccessor (DA-47c)', () => {
  it('formControl: o valor do controle chega ao campo e o clique volta ao controle, com uma emissão por clique', async () => {
    const { fixture, caixa, componente } = await montar(ComControle);
    expect(caixa.checked).toBe(false);
    const emissoes: boolean[] = [];
    componente.aceito.valueChanges.subscribe((v) => emissoes.push(v));
    interno(caixa).click();
    expect(componente.aceito.value).toBe(true);
    expect(emissoes).toEqual([true]);
    componente.aceito.setValue(false);
    fixture.detectChanges();
    await caixa.updateComplete;
    expect(interno(caixa).checked).toBe(false);
  });

  it('formControl: desabilitar o controle desabilita o campo', async () => {
    const { fixture, caixa, componente } = await montar(ComControle);
    componente.aceito.disable();
    fixture.detectChanges();
    await caixa.updateComplete;
    expect(caixa.disabled).toBe(true);
    expect(interno(caixa).disabled).toBe(true);
  });

  it('erro: só aparece depois de tocar o campo, e some quando o controle fica válido', async () => {
    const { fixture, caixa, componente } = await montar(ComControle);
    fixture.detectChanges();
    expect(caixa.invalid).toBe(false);
    componente.aceito.markAsTouched();
    fixture.detectChanges();
    expect(caixa.invalid).toBe(true);
    componente.aceito.setValue(true);
    fixture.detectChanges();
    expect(caixa.invalid).toBe(false);
  });

  it('ngModel: dois sentidos', async () => {
    const { fixture, caixa, componente } = await montar(ComNgModel);
    await vi.waitFor(() => expect(caixa.checked).toBe(true));
    interno(caixa).click();
    expect(componente.novidades).toBe(false);
    atualizar(fixture);
    componente.novidades = true;
    atualizar(fixture);
    await fixture.whenStable();
    await vi.waitFor(() => expect(caixa.checked).toBe(true));
  });

  it('[(checked)] sem Forms: a saída checkedChange atualiza o modelo e o modelo atualiza o campo', async () => {
    const { fixture, caixa, componente } = await montar(SemForms);
    expect(caixa.checked).toBe(false);
    interno(caixa).click();
    expect(componente.lembrar).toBe(true);
    atualizar(fixture);
    componente.lembrar = false;
    atualizar(fixture);
    await caixa.updateComplete;
    expect(caixa.checked).toBe(false);
  });
});
