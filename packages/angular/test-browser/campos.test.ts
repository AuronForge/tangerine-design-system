// CT-32.08 e CT-32.11: as diretivas dos campos (DA-47c) com `formControl`, `formControlName`, `ngModel` e `[(value)]`, em execução
// nos três motores. O elemento é o `<tg-text-input>` de verdade; o teste digita no `<input>` do shadow como o teclado faz.
import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
// Importa o pacote compilado (dist, em compilação parcial), como o consumidor: o `output()` só vira saída depois da compilação do Angular.
import { TgValueAccessor } from '../dist/index.js';

type Campo = HTMLElement & { value: string; disabled: boolean; invalid: boolean; updateComplete: Promise<boolean>; shadowRoot: ShadowRoot };

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Default,
  template: `<tg-text-input label="Nome" [formControl]="nome"></tg-text-input>`,
})
class ComControle {
  nome = new FormControl('inicial', { nonNullable: true, validators: [Validators.required] });
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<form [formGroup]="grupo" (ngSubmit)="enviado = true"><tg-text-input label="E-mail" formControlName="email"></tg-text-input><button type="submit">ok</button></form>`,
})
class ComGrupo {
  grupo = new FormGroup({ email: new FormControl('', { nonNullable: true, validators: [Validators.required] }) });
  enviado = false;
}

@Component({
  standalone: true,
  imports: [FormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-text-input label="Cidade" [(ngModel)]="cidade"></tg-text-input>`,
})
class ComNgModel {
  cidade = 'Recife';
}

@Component({
  standalone: true,
  imports: [TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-text-input label="Rua" [(value)]="rua"></tg-text-input>`,
})
class SemForms {
  rua = 'Rua A';
}

let fixture: ComponentFixture<unknown> | undefined;
afterEach(() => {
  fixture?.destroy();
  fixture = undefined;
});

async function montar<T>(tipo: new () => T): Promise<{ fixture: ComponentFixture<T>; campo: Campo; componente: T }> {
  const f = TestBed.createComponent(tipo);
  fixture = f;
  f.detectChanges();
  await f.whenStable();
  const campo = f.nativeElement.querySelector('tg-text-input') as Campo;
  await campo.updateComplete;
  return { fixture: f, campo, componente: f.componentInstance };
}
const interno = (campo: Campo) => campo.shadowRoot.querySelector('input') as HTMLInputElement;
/** Uma tecla: o `<input>` muda e dispara `input` (bubbles e composed), como o teclado faz. */
function digitar(campo: Campo, texto: string) {
  const input = interno(campo);
  input.value = texto;
  input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: texto, inputType: 'insertText' }));
}

describe('HIST-32: diretiva TgValueAccessor (DA-47c)', () => {
  it('formControl: o valor do controle chega ao campo e a digitação volta ao controle, com um evento por tecla', async () => {
    const { fixture, campo, componente } = await montar(ComControle);
    await campo.updateComplete;
    expect(campo.value).toBe('inicial');
    const emissoes: string[] = [];
    componente.nome.valueChanges.subscribe((v) => emissoes.push(v));
    digitar(campo, 'Ana');
    expect(componente.nome.value).toBe('Ana');
    expect(emissoes).toEqual(['Ana']);
    componente.nome.setValue('Bia');
    fixture.detectChanges();
    await campo.updateComplete;
    expect(interno(campo).value).toBe('Bia');
  });

  it('formControl: desabilitar o controle desabilita o campo', async () => {
    const { fixture, campo, componente } = await montar(ComControle);
    componente.nome.disable();
    fixture.detectChanges();
    await campo.updateComplete;
    expect(campo.disabled).toBe(true);
    expect(interno(campo).disabled).toBe(true);
  });

  it('erro: só aparece depois de tocar o campo (saída do foco), como o :user-invalid', async () => {
    const { fixture, campo, componente } = await montar(ComControle);
    componente.nome.setValue('');
    fixture.detectChanges();
    expect(campo.invalid).toBe(false);
    campo.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    componente.nome.markAsTouched();
    fixture.detectChanges();
    expect(campo.invalid).toBe(true);
    componente.nome.setValue('ok');
    fixture.detectChanges();
    expect(campo.invalid).toBe(false);
  });

  it('formControlName e envio: o formulário enviado mostra o erro do campo vazio', async () => {
    const { fixture, campo } = await montar(ComGrupo);
    expect(campo.invalid).toBe(false);
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(campo.invalid).toBe(true);
  });

  it('ngModel: dois sentidos', async () => {
    const { fixture, campo, componente } = await montar(ComNgModel);
    await vi.waitFor(() => expect(campo.value).toBe('Recife'));
    digitar(campo, 'Olinda');
    expect(componente.cidade).toBe('Olinda');
    componente.cidade = 'Paulista';
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(campo.value).toBe('Paulista'));
  });

  it('[(value)] sem Forms: a saída valueChange atualiza o modelo e o modelo atualiza o campo', async () => {
    const { fixture, campo, componente } = await montar(SemForms);
    expect(campo.value).toBe('Rua A');
    digitar(campo, 'Rua B');
    expect(componente.rua).toBe('Rua B');
    componente.rua = 'Rua C';
    fixture.detectChanges();
    await campo.updateComplete;
    expect(campo.value).toBe('Rua C');
  });

  it('o elemento continua emitindo só input e change nativos: nenhum evento tg-* nem valueChange no DOM', async () => {
    const { campo } = await montar(SemForms);
    const tipos: string[] = [];
    for (const t of ['input', 'change', 'valueChange', 'tg-input', 'tg-change']) campo.addEventListener(t, () => tipos.push(t));
    digitar(campo, 'x');
    expect(tipos).toEqual(['input']);
  });
});
