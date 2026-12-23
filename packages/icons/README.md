# @auronforge/tangerine-icons

Ícones do Tangerine Design System: os 2.060 ícones gratuitos do Font Awesome Free 6.7.2, um módulo por ícone, só com dados.

| Estilo | Import | Exportação | Nome no `<tg-icon>` |
| --- | --- | --- | --- |
| Sólido (padrão) | `@auronforge/tangerine-icons/fa/solid/eye.js` | `faEye` | `eye` |
| Regular | `@auronforge/tangerine-icons/fa/regular/eye.js` | `farEye` | `regular-eye` |
| Marcas | `@auronforge/tangerine-icons/brands/<nome>.js` | `fab<Nome>` | `brands-<nome>` |

```js
import { registerIcons } from '@auronforge/tangerine-components';
import { faCalendar } from '@auronforge/tangerine-icons/fa/solid/calendar.js';

registerIcons([faCalendar]);
```

```html
<tg-icon name="calendar"></tg-icon>
<tg-icon name="calendar" label="Data do evento"></tg-icon>
```

Não existe export com todos os ícones: o produto recebe só os que importa.

## Licença

Os ícones seguem a CC BY 4.0, e as marcas pertencem aos respectivos titulares: veja `THIRD-PARTY-NOTICES.md`. Cada módulo traz o aviso de licença em um comentário `/*! … */`. Alguns bundlers apagam esse comentário ao minificar; nesse caso, mantenha a atribuição ao Font Awesome no seu produto.
