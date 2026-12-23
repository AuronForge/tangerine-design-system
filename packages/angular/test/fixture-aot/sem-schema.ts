import { Component } from '@angular/core';

// Controle negativo: sem os esquemas o AOT recusa <tg-button>. Só é compilado pelo teste.
@Component({ selector: 'app-sem-schema', standalone: true, template: `<tg-button label="x"></tg-button>` })
export class SemSchema {}
