import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TgValueAccessor } from '@auronforge/tangerine-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <form [formGroup]="formulario" (ngSubmit)="enviar()" novalidate>
      <tg-text-input label="Nome" formControlName="nome" errorMessage="Informe o nome"></tg-text-input>
      <tg-text-input label="Cidade" [(value)]="cidade"></tg-text-input>
      <tg-button type="submit" color="primary" variant="filled" label="Salvar"></tg-button>
      <p role="status">{{ enviado && 'Enviado: ' + enviado }}</p>
    </form>
  `,
})
export class AppComponent {
  enviado = '';
  cidade = '';
  formulario = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  enviar() {
    if (this.formulario.valid) this.enviado = this.formulario.controls.nome.value;
  }
}
