import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import '@auronforge/tangerine-angular';

// Uso oficial (DA-39a): o AOT só aceita `schemas` como lista literal; o import registra os elementos.
@Component({
  selector: 'app-exemplo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-button color="secondary" variant="outlined" size="lg" type="submit" label="Salvar" accessible-label="Salvar tudo" (click)="clicou()">Salvar</tg-button>`,
})
export class Exemplo {
  clicou(): void {}
}
