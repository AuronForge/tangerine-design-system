import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TgCheckedAccessor, TgValueAccessor } from '@auronforge/tangerine-angular';

// Uso oficial (DA-39a): o AOT só aceita `schemas` como lista literal; o import registra os elementos.
// Os campos (DA-47c) usam a diretiva exportada: `formControl`, `formControlName`, `ngModel` e `[(value)]` (sem Forms).
@Component({
  selector: 'app-exemplo',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, TgValueAccessor, TgCheckedAccessor],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-button color="secondary" variant="outlined" size="lg" type="submit" label="Salvar" accessible-label="Salvar tudo" (click)="clicou()">Salvar</tg-button>
    <tg-text-input label="Nome" [formControl]="nome"></tg-text-input>
    <form [formGroup]="grupo"><tg-text-input label="E-mail" type="email" formControlName="email"></tg-text-input></form>
    <tg-text-input label="Cidade" [(ngModel)]="cidade"></tg-text-input>
    <tg-text-input label="Rua" [(value)]="rua"></tg-text-input>
    <tg-password-input label="Senha" [formControl]="senha"></tg-password-input>
    <tg-checkbox label="Aceito" [formControl]="aceito"></tg-checkbox>
    <tg-checkbox label="Novidades" [(checked)]="novidades"></tg-checkbox>
    <tg-switch label="Notificações" [formControl]="notificacoes"></tg-switch>
    <tg-switch label="Alertas" [(checked)]="alertas"></tg-switch>
    <tg-radio-group label="Plano" [formControl]="plano"><tg-radio value="a">Básico</tg-radio><tg-radio value="b">Pro</tg-radio></tg-radio-group>
    <tg-radio-group label="Ciclo" [(value)]="ciclo"><tg-radio value="m">Mensal</tg-radio><tg-radio value="a">Anual</tg-radio></tg-radio-group>
    <tg-chip label="Design" removable (tg-remove)="clicou()"></tg-chip>
    <tg-chip label="Filtro" selectable [selected]="true" (change)="clicou()"></tg-chip>`,
})
export class Exemplo {
  nome = new FormControl('');
  senha = new FormControl('');
  grupo = new FormGroup({ email: new FormControl('') });
  cidade = '';
  rua = '';
  aceito = new FormControl(false);
  novidades = false;
  notificacoes = new FormControl(false);
  alertas = false;
  plano = new FormControl('a');
  ciclo = 'm';
  clicou(): void {}
}
