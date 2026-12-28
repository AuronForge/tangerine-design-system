import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import '@auronforge/tangerine-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<tg-button color="primary" variant="filled" label="Salvar"></tg-button>`,
})
export class AppComponent {}
