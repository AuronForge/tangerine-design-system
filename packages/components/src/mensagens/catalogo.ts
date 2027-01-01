import type { Idioma } from '../idioma/idioma.js';

/**
 * Catálogo padrão de textos internos dos componentes (HIST-13, DA-14). Um objeto por idioma, sem biblioteca de i18n.
 * Chave no formato `nomeDoComponente.chave`, em camelCase e inglês. Remover ou renomear uma chave é quebra (DA-31).
 * Chave nova exige os três idiomas no mesmo PR (o teste de catálogo confere). Os textos são do UX Writer.
 * As chaves abaixo são o ponto de partida do catálogo; cada componente novo acrescenta as suas.
 */
export const pt = {
  passwordField: {
    show: 'Mostrar senha',
    hide: 'Ocultar senha',
  },
  pagination: {
    page: (n: number) => `Página ${n}`,
  },
  link: {
    newTab: 'abre em nova aba',
  },
  field: {
    required: 'obrigatório',
    selectOne: 'Selecione uma opção',
    selectAtLeastOne: 'Selecione ao menos uma opção',
  },
  checkbox: {
    selectAll: 'Selecionar todos',
  },
  chip: {
    remove: (label: string) => `Remover ${label}`,
  },
  switch: {
    on: 'Ligado',
    off: 'Desligado',
  },
} as const;

type Forma<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => string ? (...args: A) => string : T[K] extends string ? string : Forma<T[K]>;
};

/** Forma completa do catálogo: toda chave com o seu texto, ou com uma função que devolve o texto. */
export type TangerineMessages = Forma<typeof pt>;

export const en: TangerineMessages = {
  passwordField: {
    show: 'Show password',
    hide: 'Hide password',
  },
  pagination: {
    page: (n) => `Page ${n}`,
  },
  link: {
    newTab: 'opens in a new tab',
  },
  field: {
    required: 'required',
    selectOne: 'Select an option',
    selectAtLeastOne: 'Select at least one option',
  },
  checkbox: {
    selectAll: 'Select all',
  },
  chip: {
    remove: (label) => `Remove ${label}`,
  },
  switch: {
    on: 'On',
    off: 'Off',
  },
};

export const es: TangerineMessages = {
  passwordField: {
    show: 'Mostrar contraseña',
    hide: 'Ocultar contraseña',
  },
  pagination: {
    page: (n) => `Página ${n}`,
  },
  link: {
    newTab: 'se abre en una pestaña nueva',
  },
  field: {
    required: 'obligatorio',
    selectOne: 'Selecciona una opción',
    selectAtLeastOne: 'Selecciona al menos una opción',
  },
  checkbox: {
    selectAll: 'Seleccionar todo',
  },
  chip: {
    remove: (label) => `Quitar ${label}`,
  },
  switch: {
    on: 'Activado',
    off: 'Desactivado',
  },
};

/** Os três catálogos padrão, por idioma. */
export const CATALOGOS: Readonly<Record<Idioma, TangerineMessages>> = { pt, en, es };
