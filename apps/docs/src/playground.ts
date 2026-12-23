// Contrato do link "Abrir no playground" com o Storybook (HIST-16/HIST-22, ADR-0018, DA-35).
// Os nomes dos globais e os valores são os de `apps/storybook/src/globais.ts`; o teste da docs confere que são os mesmos.

export const LOCALES = ['pt', 'en', 'es'] as const;
export const TEMAS = ['a', 'b'] as const;
export const MODOS = ['light', 'dark'] as const;

export type Locale = (typeof LOCALES)[number];
export type Tema = (typeof TEMAS)[number];
export type Modo = (typeof MODOS)[number];

/** Idioma do Storybook (`pt`, `en`, `es`) para o `lang` da página (`pt-BR`, `en`, `es`). */
export function localeDaPagina(lang: string): Locale {
  const primeiro = lang.toLowerCase().split('-')[0] ?? '';
  return (LOCALES as readonly string[]).includes(primeiro) ? (primeiro as Locale) : 'pt';
}

/** Endereço do Storybook para uma story, com idioma, tema e modo por `?globals=` (sem iframe, nova aba). */
export function urlDoPlayground(base: string, idDaStory: string, locale: Locale, tema: Tema, modo: Modo): string {
  const raiz = base.endsWith('/') ? base : `${base}/`;
  // `?globals=` usa `;` entre pares e `:` entre nome e valor, por isso o texto é montado à mão.
  return `${raiz}?path=${encodeURIComponent(`/story/${idDaStory}`)}&globals=locale:${locale};theme:${tema};mode:${modo}`;
}
