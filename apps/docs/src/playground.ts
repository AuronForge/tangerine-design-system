// Contrato do link "Abrir no playground" com o Storybook (HIST-16/HIST-22, ADR-0018, DA-35).
// Os nomes dos globais e os valores vêm do pacote compartilhado com o Storybook (DA-44): nenhum app importa o outro (DA-34).
import { GLOBAIS, type Locale, type Modo, type Tema } from '@auronforge/tangerine-contrato-playground';

export const LOCALES = GLOBAIS.locale.valores;
export const TEMAS = GLOBAIS.theme.valores;
export const MODOS = GLOBAIS.mode.valores;

export type { Locale, Modo, Tema };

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
