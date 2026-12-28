// CT-35.08: a diretiva TgCheckedAccessor (DA-47c) no `<tg-switch>` com `formControl`, `ngModel` e `[(checked)]`, em execução nos três motores. O elemento é o
// `<tg-switch>` de verdade; o teste alterna pelo `<input>` do shadow como o teclado e o mouse fazem. O Switch não tem `invalid`: a diretiva não o escreve.
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Importa o pacote compilado (dist, em compilação parcial), como o consumidor.
import { TgCheckedAccessor } from '../dist/index.js';

type Interruptor = HTMLElement & { checked: boolean; disabled: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `<tg-switch label="Notificações" [formControl]="ligado"></tg-switch>`,
})
class ComControle {
  ligado = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
}

@Component({
  standalone: true,
  imports: [FormsModule, TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-switch label="Alertas" [(ngModel)]="alertas"></tg-switch>`,
})
class ComNgModel {
  alertas = true;
}

@Component({
  standalone: true,
  imports: [TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-switch label="Lembrete" [(checked)]="lembrar"></tg-switch>`,
})
class SemForms {
  lembrar = false;
}

let fixture: ComponentFixture<unknown> | undefined;
afterEach(() => {
  fixture?.destroy();
  fixture = undefined;
});

async function montar<T>(tipo: new () => T): Promise<{ fixture: ComponentFixture<T>; interruptor: Interruptor; componente: T }> {
  const f = TestBed.createComponent(tipo);
  fixture = f;
  f.detectChanges();
  await f.whenStable();
  const interruptor = f.nativeElement.querySelector('tg-switch') as Interruptor;
  await interruptor.updateComplete;
  return { fixture: f, interruptor, componente: f.componentInstance };
}
/**
 * Como no app: a detecção de mudanças roda depois do evento (o binding vê o valor novo) e, depois de um novo valor no modelo, o componente
 * é marcado como sujo (em zoneless, atribuir uma propriedade comum não o marca).
 */
function atualizar(f: ComponentFixture<unknown>) {
  f.componentRef.injector.get(ChangeDetectorRef).markForCheck();
  f.detectChanges();
}
const interno = (c: Interruptor) => c.shadowRoot.querySelector('input') as HTMLInputElement;

describe('HIST-35: diretiva TgCheckedAccessor (DA-47c)', () => {
  it('formControl: o valor do controle chega ao campo e o clique volta ao controle, com uma emissão por clique', async () => {
    const { fixture, interruptor, componente } = await montar(ComControle);
    expect(interruptor.checked).toBe(false);
    const emissoes: boolean[] = [];
    componente.ligado.valueChanges.subscribe((v) => emissoes.push(v));
    interno(interruptor).click();
    expect(componente.ligado.value).toBe(true);
    expect(emissoes).toEqual([true]);
    componente.ligado.setValue(false);
    fixture.detectChanges();
    await interruptor.updateComplete;
    expect(interno(interruptor).checked).toBe(false);
  });

  it('formControl: desabilitar o controle desabilita o campo', async () => {
    const { fixture, interruptor, componente } = await montar(ComControle);
    componente.ligado.disable();
    fixture.detectChanges();
    await interruptor.updateComplete;
    expect(interruptor.disabled).toBe(true);
    expect(interno(interruptor).disabled).toBe(true);
  });

  it('não escreve `invalid` no campo, que não tem essa propriedade', async () => {
    const { fixture, interruptor, componente } = await montar(ComControle);
    componente.ligado.markAsTouched();
    fixture.detectChanges();
    expect('invalid' in interruptor).toBe(false);
  });

  it('ngModel: dois sentidos', async () => {
    const { fixture, interruptor, componente } = await montar(ComNgModel);
    await vi.waitFor(() => expect(interruptor.checked).toBe(true));
    interno(interruptor).click();
    expect(componente.alertas).toBe(false);
    atualizar(fixture);
    componente.alertas = true;
    atualizar(fixture);
    await fixture.whenStable();
    await vi.waitFor(() => expect(interruptor.checked).toBe(true));
  });

  it('[(checked)] sem Forms: a saída checkedChange atualiza o modelo e o modelo atualiza o campo', async () => {
    const { fixture, interruptor, componente } = await montar(SemForms);
    expect(interruptor.checked).toBe(false);
    interno(interruptor).click();
    expect(componente.lembrar).toBe(true);
    atualizar(fixture);
    componente.lembrar = false;
    atualizar(fixture);
    await interruptor.updateComplete;
    expect(interruptor.checked).toBe(false);
  });
});
