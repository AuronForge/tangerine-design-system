// Contrato entre a documentação e o Storybook (HIST-16, critério 5; ADR-0018/DA-35).
// Os nomes dos globais e os valores são a API: a documentação os envia por URL
// (`?globals=locale:es;theme:b;mode:dark`). Renomear qualquer um é quebra.

export const GLOBAIS = {
  theme: { padrao: 'a', valores: ['a', 'b'] },
  mode: { padrao: 'light', valores: ['light', 'dark'] },
  locale: { padrao: 'pt', valores: ['pt', 'en', 'es'] },
} as const;

export type Tema = (typeof GLOBAIS.theme.valores)[number];
export type Modo = (typeof GLOBAIS.mode.valores)[number];
export type Locale = (typeof GLOBAIS.locale.valores)[number];

/** Nome próprio de cada idioma, na barra (critério 1). A interface do Storybook fica em inglês (DA-33). */
export const NOMES_DE_IDIOMA: Readonly<Record<Locale, string>> = { pt: 'Português', en: 'English', es: 'Español' };

/** Títulos do seletor de tema e de modo (interface em inglês, DA-33). */
export const NOMES_DE_TEMA: Readonly<Record<Tema, string>> = { a: 'Theme A (default)', b: 'Theme B' };
export const NOMES_DE_MODO: Readonly<Record<Modo, string>> = { light: 'Light', dark: 'Dark' };

/** Valor do atributo `lang` da story para cada idioma do seletor. */
export const LANG_POR_LOCALE: Readonly<Record<Locale, string>> = { pt: 'pt-BR', en: 'en', es: 'es' };
