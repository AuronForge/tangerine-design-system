import type { Idioma } from './idioma.js';

/** Localidade do `Intl` para cada idioma dos componentes (HIST-15). `pt` usa pt-BR e `es` usa es-419, como na normalização do idioma (`es-419` → `es`). */
const LOCALIDADE: Record<Idioma, string> = { pt: 'pt-BR', en: 'en', es: 'es-419' };

/** Número no formato do idioma: 1234.5 → "1.234,5" (pt), "1,234.5" (en). Interno. */
export function formatarNumero(idioma: Idioma, valor: number, opcoes?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOCALIDADE[idioma], opcoes).format(valor);
}

/** Data no formato do idioma. Sem opções, usa a data curta. Interno. */
export function formatarData(idioma: Idioma, valor: Date | number, opcoes: Intl.DateTimeFormatOptions = { dateStyle: 'short' }): string {
  return new Intl.DateTimeFormat(LOCALIDADE[idioma], opcoes).format(valor);
}
