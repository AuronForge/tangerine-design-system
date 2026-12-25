// Textos da tabela de API por idioma (UX Writer, `conteudo/button/api-textos-pt-en-es.md`).
// O pt vem do JSDoc do componente (custom-elements.json); aqui ficam en e es. O teste confere que não falta nenhum item.
import type { Locale } from './playground';

type Textos = Record<string, string>;

export const DESCRICOES: Record<'tg-button' | 'tg-icon-button' | 'tg-icon', Record<Exclude<Locale, 'pt'>, Textos>> = {
  'tg-button': {
    en: {
      color: 'Action color.',
      variant: 'Button appearance.',
      size: 'Size of the button.',
      type: 'Button type. The default is `button`, so it does not submit a form by accident.',
      disabled: 'Disables the button.',
      label: 'Label text. The default slot content takes precedence.',
      accessibleLabel: 'Accessible name of the button, for screen readers.',
      accessibleDescription: 'Accessible description of the button, announced after the name.',
      slot: 'Button label (text or inline markup).',
      // Revisado pela UX Writer.
      'part:base': 'The inner native `<button>`.',
      'part:label': 'The `<span>` that wraps the label.',
      '--tg-button-radius': 'Border radius of the button.',
      '--tg-button-font-weight': 'Font weight of the label.',
    },
    es: {
      color: 'Color de la acción.',
      variant: 'Apariencia del botón.',
      size: 'Tamaño del botón.',
      type: 'Tipo del botón. El valor predeterminado es `button`, para no enviar el formulario por accidente.',
      disabled: 'Deshabilita el botón.',
      label: 'Texto de la etiqueta. El contenido de la ranura predeterminada tiene prioridad.',
      accessibleLabel: 'Nombre accesible del botón, para lectores de pantalla.',
      accessibleDescription: 'Descripción accesible del botón, anunciada después del nombre.',
      slot: 'Etiqueta del botón (texto o marcado en línea).',
      // Revisado pela UX Writer.
      'part:base': 'El `<button>` nativo interno.',
      'part:label': 'El `<span>` que envuelve la etiqueta.',
      '--tg-button-radius': 'Radio del borde del botón.',
      '--tg-button-font-weight': 'Peso de la fuente de la etiqueta.',
    },
  },
  'tg-icon-button': {
    en: {
      icon: 'Name of a registered icon.',
      label: 'Accessible name of the button, which has no visible text. Required: without it the component renders and warns in development.',
      color: 'Action color.',
      variant: 'Button appearance. The default is `text`.',
      size: 'Size of the button.',
      type: 'Button type. The default is `button`, so it does not submit a form by accident.',
      disabled: 'Disables the button.',
      accessibleDescription: 'Accessible description of the button, announced after the name.',
      'part:base': 'The inner native `<button>`.',
      '--tg-icon-button-radius': 'Border radius of the button. Defaults to `--tg-button-radius`.',
    },
    es: {
      icon: 'Nombre de un ícono registrado.',
      label: 'Nombre accesible del botón, que no tiene texto visible. Obligatorio: sin él el componente se renderiza y avisa en desarrollo.',
      color: 'Color de la acción.',
      variant: 'Apariencia del botón. El valor predeterminado es `text`.',
      size: 'Tamaño del botón.',
      type: 'Tipo del botón. El valor predeterminado es `button`, para no enviar el formulario por accidente.',
      disabled: 'Deshabilita el botón.',
      accessibleDescription: 'Descripción accesible del botón, anunciada después del nombre.',
      'part:base': 'El `<button>` nativo interno.',
      '--tg-icon-button-radius': 'Radio del borde del botón. Por defecto es `--tg-button-radius`.',
    },
  },
  'tg-icon': {
    en: {
      name: 'Name of the registered icon. If the name is not registered, the icon stays empty and warns in development.',
      label: 'Accessible name, for an icon with its own meaning. Without it, the icon is decorative and screen readers skip it.',
      size: 'Size of the icon.',
      'part:svg': 'The inner `<svg>`.',
      '--tg-icon-size-sm': 'Size of the `sm` icon.',
      '--tg-icon-size-md': 'Size of the `md` icon.',
      '--tg-icon-size-lg': 'Size of the `lg` icon.',
    },
    es: {
      name: 'Nombre del ícono registrado. Si el nombre no está registrado, el ícono queda vacío y avisa en desarrollo.',
      label: 'Nombre accesible, para un ícono con significado propio. Sin él, el ícono es decorativo y los lectores de pantalla lo omiten.',
      size: 'Tamaño del ícono.',
      'part:svg': 'El `<svg>` interno.',
      '--tg-icon-size-sm': 'Tamaño del ícono `sm`.',
      '--tg-icon-size-md': 'Tamaño del ícono `md`.',
      '--tg-icon-size-lg': 'Tamaño del ícono `lg`.',
    },
  },
};

export const ROTULOS: Record<Locale, Record<string, string>> = {
  pt: { propriedades: 'Propriedades e atributos', nome: 'Nome', atributo: 'Atributo', tipo: 'Tipo', padrao: 'Padrão', descricao: 'Descrição', slots: 'Slots', partes: 'Parts (CSS)', css: 'Propriedades CSS', padraoSlot: '(padrão)' },
  en: { propriedades: 'Properties and attributes', nome: 'Name', atributo: 'Attribute', tipo: 'Type', padrao: 'Default', descricao: 'Description', slots: 'Slots', partes: 'Parts (CSS)', css: 'CSS properties', padraoSlot: '(default)' },
  es: { propriedades: 'Propiedades y atributos', nome: 'Nombre', atributo: 'Atributo', tipo: 'Tipo', padrao: 'Predeterminado', descricao: 'Descripción', slots: 'Slots', partes: 'Parts (CSS)', css: 'Propiedades CSS', padraoSlot: '(predeterminado)' },
};

export const ROTULOS_DO_LINK: Record<Locale, { texto: string; nome: string }> = {
  pt: { texto: 'Abrir no playground (abre em nova aba)', nome: 'Abrir no playground (abre em nova aba)' },
  en: { texto: 'Open in playground (opens in a new tab)', nome: 'Open in playground (opens in a new tab)' },
  es: { texto: 'Abrir en el playground (se abre en una pestaña nueva)', nome: 'Abrir en el playground (se abre en una pestaña nueva)' },
};

/** Texto alternativo da figura de anatomia (UX Writer); as páginas en e es usam o mesmo PNG. */
export const ALT_ANATOMIA_BUTTON: Record<Locale, string> = {
  pt: 'Anatomia do botão: 1, rótulo; 2, área preenchida do container; 3, espaçamento interno horizontal; 4, anel de foco, por fora da borda.',
  en: 'Button anatomy: 1, label; 2, filled container area; 3, horizontal inner padding; 4, focus ring outside the border.',
  es: 'Anatomía del botón: 1, etiqueta; 2, área rellena del contenedor; 3, relleno interno horizontal; 4, anillo de foco fuera del borde.',
};
