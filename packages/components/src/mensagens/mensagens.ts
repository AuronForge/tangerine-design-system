import { CATALOGOS, type TangerineMessages } from './catalogo.js';
import type { Idioma } from '../idioma/idioma.js';

/** Idioma de um catálogo de mensagens: `'pt' | 'en' | 'es'`. */
export type TangerineLocale = Idioma;

type Profundo<T> = { [K in keyof T]?: T[K] extends (...args: never[]) => string ? T[K] : T[K] extends string ? string : Profundo<T[K]> };

/** Parte do catálogo, em profundidade: só as chaves que o produto quer trocar. */
export type TangerinePartialMessages = Profundo<TangerineMessages>;

export type { TangerineMessages };

type Valor = string | ((...args: never[]) => string);

type Chaves<T> = { [K in keyof T & string]: T[K] extends Valor ? K : `${K}.${Chaves<T[K]>}` }[keyof T & string];

/** Chave de mensagem no formato `nomeDoComponente.chave`, como `passwordField.show`. Interno. */
export type ChaveDeMensagem = Chaves<TangerineMessages>;

// Mensagens definidas pelo produto com setTangerineMessages, por idioma (segundo nível da precedência).
const globais: Record<Idioma, Record<string, unknown>> = { pt: {}, en: {}, es: {} };
const ouvintes = new Set<() => void>();

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

// Chaves que nunca viram texto e que poderiam alterar o protótipo dos objetos se fossem mescladas.
const PERIGOSAS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

function mesclar(destino: Record<string, unknown>, origem: Record<string, unknown>): void {
  for (const [chave, valor] of Object.entries(origem)) {
    if (valor === undefined || PERIGOSAS.has(chave)) continue;
    if (ehObjeto(valor)) {
      const atual = Object.hasOwn(destino, chave) ? destino[chave] : undefined;
      const filho = ehObjeto(atual) ? atual : {};
      destino[chave] = filho;
      mesclar(filho, valor);
    } else {
      destino[chave] = valor;
    }
  }
}

/**
 * Troca textos dos componentes para um idioma, sem fork. Chamadas repetidas mesclam com o que já foi definido
 * e a última vence por chave. Os componentes já renderizados se atualizam.
 */
export function setTangerineMessages(lang: TangerineLocale, messages: TangerinePartialMessages): void {
  mesclar(globais[lang], messages as Record<string, unknown>);
  for (const ouvinte of [...ouvintes]) ouvinte();
}

/** Registra um ouvinte chamado quando `setTangerineMessages` muda algo. Devolve a função que cancela. Interno. */
export function aoMudarMensagens(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => void ouvintes.delete(ouvinte);
}

function ler(no: unknown, caminho: string[]): Valor | undefined {
  let atual = no;
  for (const parte of caminho) {
    if (!ehObjeto(atual) || PERIGOSAS.has(parte) || !Object.hasOwn(atual, parte)) return undefined;
    atual = atual[parte];
  }
  return typeof atual === 'string' || typeof atual === 'function' ? (atual as Valor) : undefined;
}

/**
 * Busca um texto: propriedade `messages` do componente, depois `setTangerineMessages`, depois o catálogo padrão.
 * Se a chave tem função, ela é chamada com os argumentos. Interno.
 */
export function obterMensagem(idioma: Idioma, chave: ChaveDeMensagem, propriedade?: TangerinePartialMessages, ...args: unknown[]): string {
  const caminho = chave.split('.');
  const valor = ler(propriedade, caminho) ?? ler(globais[idioma], caminho) ?? ler(CATALOGOS[idioma], caminho) ?? ler(CATALOGOS.pt, caminho);
  if (valor === undefined) return chave;
  return typeof valor === 'function' ? (valor as (...a: unknown[]) => string)(...args) : valor;
}

/** Zera as mensagens definidas com setTangerineMessages. Só para testes. Interno. */
export function limparMensagensGlobais(): void {
  for (const idioma of Object.keys(globais) as Idioma[]) globais[idioma] = {};
  for (const ouvinte of [...ouvintes]) ouvinte();
}
