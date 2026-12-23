import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import '@auronforge/tangerine-angular';

// O AOT só aceita `schemas` como lista literal; uma constante importada (TANGERINE_SCHEMAS) não é analisável
// a partir de um pacote compilado só com tsc (NG1010). Por isso o uso documentado é o literal abaixo.
@Component({
  selector: 'app-exemplo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-button variant="secondary" size="lg" type="submit" label="Salvar" accessible-label="Salvar tudo" (click)="clicou()">Salvar</tg-button>`,
})
export class Exemplo {
  clicou(): void {}
}
