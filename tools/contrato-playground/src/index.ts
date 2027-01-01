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

// Stories do Storybook que a documentação liga pelo "Abrir no playground" (HIST-22, DA-44).
// O Storybook declara `id` no meta e o nome da exportação; a documentação monta o endereço com o mesmo mapa.
// Renomear uma entrada daqui é quebrar o link: o teste do Storybook confere que cada id existe no index.json.

export const STORIES_DA_DOCUMENTACAO = {
  'button-playground': { meta: 'components-button', story: 'playground' },
  'text-playground': { meta: 'components-text', story: 'playground' },
  'icon-button-playground': { meta: 'components-icon-button', story: 'playground' },
  'text-input-playground': { meta: 'components-text-input', story: 'playground' },
  'checkbox-playground': { meta: 'components-checkbox', story: 'playground' },
  'switch-playground': { meta: 'components-switch', story: 'playground' },
  'checkbox-group-playground': { meta: 'components-checkbox-group', story: 'playground' },
  'radio-group-playground': { meta: 'components-radio-group', story: 'playground' },
  'heading-playground': { meta: 'components-heading', story: 'playground' },
  'link-playground': { meta: 'components-link', story: 'playground' },
  'chip-playground': { meta: 'components-chip', story: 'playground' },
  'badge-playground': { meta: 'components-badge', story: 'playground' },
  'box-playground': { meta: 'components-box', story: 'playground' },
  'surface-playground': { meta: 'components-surface', story: 'playground' },
  'stack-playground': { meta: 'components-stack', story: 'playground' },
  'grid-playground': { meta: 'components-grid', story: 'playground' },
  'password-input-playground': { meta: 'components-password-input', story: 'playground' },
  'container-playground': { meta: 'components-container', story: 'playground' },
} as const;

export type ChaveDeStory = keyof typeof STORIES_DA_DOCUMENTACAO;

/** Id da story no Storybook, como em `components-button--playground`. */
export function idDaStory(chave: ChaveDeStory): string {
  const { meta, story } = STORIES_DA_DOCUMENTACAO[chave];
  return `${meta}--${story}`;
}
