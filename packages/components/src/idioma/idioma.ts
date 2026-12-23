/** Idiomas suportados pelos textos internos dos componentes (HIST-12). Interno: não entra nos exports. */
export type Idioma = 'pt' | 'en' | 'es';

/** Reserva quando o `lang` é ausente ou de um idioma sem catálogo (DA-14). */
export const IDIOMA_RESERVA: Idioma = 'pt';

const SUPORTADOS: readonly string[] = ['pt', 'en', 'es'];

/**
 * Normaliza um valor de `lang` para um idioma suportado: `pt-BR` → `pt`, `en-US` → `en`, `es-419` → `es`.
 * Qualquer outro valor, vazio ou ausente cai na reserva pt-BR.
 */
export function normalizarIdioma(lang: string | null | undefined): Idioma {
  const primeiro = (lang ?? '').trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return SUPORTADOS.includes(primeiro) ? (primeiro as Idioma) : IDIOMA_RESERVA;
}

/**
 * Valor de `lang` do ancestral mais próximo que o declara, atravessando shadow roots
 * (do shadow root segue-se para o host). Sem nenhum, vale `document.documentElement.lang`.
 * Um `lang` vazio não conta como declaração e a busca continua para cima.
 */
export function encontrarLang(inicio: Element): string {
  let no: Element | null = inicio;
  while (no) {
    const lang = no.getAttribute('lang');
    if (lang !== null && lang.trim() !== '') return lang;
    const pai: Element | null = no.parentElement;
    if (pai) {
      no = pai;
      continue;
    }
    const raiz = no.getRootNode();
    no = raiz instanceof ShadowRoot ? raiz.host : null;
  }
  return inicio.ownerDocument.documentElement.getAttribute('lang') ?? '';
}

/** Idioma ativo de um elemento: `lang` do ancestral mais próximo (ou do `<html>`), normalizado. */
export function resolverIdioma(elemento: Element): Idioma {
  return normalizarIdioma(encontrarLang(elemento));
}
