// Registra os elementos <tg-*> ao importar o pacote (DA-22).
import '@auronforge/tangerine-components';

export type { TgButton, TgIcon } from '@auronforge/tangerine-components';

// Uso no Angular (DA-39a): `import '@auronforge/tangerine-angular'` para registrar e `schemas: [CUSTOM_ELEMENTS_SCHEMA]`
// no componente. O AOT só aceita `schemas` como lista literal, por isso o pacote não exporta uma constante de schemas.
// O Button não tem valor e não implementa ControlValueAccessor.
