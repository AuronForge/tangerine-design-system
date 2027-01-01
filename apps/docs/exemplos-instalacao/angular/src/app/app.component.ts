import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import '@auronforge/tangerine-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  // O chip não se remove sozinho: o evento tg-remove chega no template e a lista do produto decide.
  template: `
    <tg-button color="primary" variant="filled" label="Salvar"></tg-button>
    @for (filtro of filtros; track filtro) {
      <tg-chip [label]="filtro" removable (tg-remove)="remover(filtro)"></tg-chip>
    }
  `,
})
export class AppComponent {
  filtros = ['Design', 'Código'];

  remover(filtro: string): void {
    this.filtros = this.filtros.filter((f) => f !== filtro);
  }
}
