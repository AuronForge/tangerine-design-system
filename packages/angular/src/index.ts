import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import type { TgButton } from '@auronforge/tangerine-components';

// Registra os elementos <tg-*> ao importar o pacote (DA-22).
import '@auronforge/tangerine-components';

export { ELEMENTOS_TANGERINE } from './generated/elementos.js';
export type { TgButton };

/**
 * Esquemas para o `schemas` de um componente standalone ou de um NgModule, para o template aceitar `<tg-*>`:
 * `@Component({ schemas: TANGERINE_SCHEMAS, ... })`. O Button não tem valor e não implementa
 * ControlValueAccessor; o uso é direto, com atributos e propriedades do elemento.
 */
export const TANGERINE_SCHEMAS = [CUSTOM_ELEMENTS_SCHEMA];
