import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TgValueAccessor } from '@auronforge/tangerine-angular';

// Uso oficial (DA-39a): o AOT só aceita `schemas` como lista literal; o import registra os elementos.
// Os campos (DA-47c) usam a diretiva exportada: `formControl`, `formControlName`, `ngModel` e `[(value)]` (sem Forms).
@Component({
  selector: 'app-exemplo',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, TgValueAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-button color="secondary" variant="outlined" size="lg" type="submit" label="Salvar" accessible-label="Salvar tudo" (click)="clicou()">Salvar</tg-button>
    <tg-text-input label="Nome" [formControl]="nome"></tg-text-input>
    <form [formGroup]="grupo"><tg-text-input label="E-mail" type="email" formControlName="email"></tg-text-input></form>
    <tg-text-input label="Cidade" [(ngModel)]="cidade"></tg-text-input>
    <tg-text-input label="Rua" [(value)]="rua"></tg-text-input>`,
})
export class Exemplo {
  nome = new FormControl('');
  grupo = new FormGroup({ email: new FormControl('') });
  cidade = '';
  rua = '';
  clicou(): void {}
}
