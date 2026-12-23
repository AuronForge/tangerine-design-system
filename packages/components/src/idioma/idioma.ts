/** Idiomas suportados pelos textos internos dos componentes (HIST-12). Interno: não entra nos exports. */
export type Idioma = 'pt' | 'en' | 'es';

/** Reserva quando o `lang` é ausente ou de um idioma sem catálogo (DA-14). */
export const IDIOMA_RESERVA: Idioma = 'pt';

const DOCUMENT_FRAGMENT_NODE = 11;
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
 * Como no HTML, `lang=""` é uma declaração (idioma desconhecido): a busca para ali e o idioma cai na reserva.
 */
export function encontrarLang(inicio: Element): string {
  let no: Element | null = inicio;
  while (no) {
    const lang = no.getAttribute('lang');
    if (lang !== null) return lang;
    const pai: Element | null = no.parentElement;
    if (pai) {
      no = pai;
      continue;
    }
    // Sem `instanceof ShadowRoot`: ele falha com nós de outro realm (iframe, documento importado).
    const raiz = no.getRootNode() as Node & { host?: Element };
    no = raiz.nodeType === DOCUMENT_FRAGMENT_NODE && raiz.host ? raiz.host : null;
  }
  return inicio.ownerDocument.documentElement.getAttribute('lang') ?? '';
}

/** Idioma ativo de um elemento: `lang` do ancestral mais próximo (ou do `<html>`), normalizado. */
export function resolverIdioma(elemento: Element): Idioma {
  return normalizarIdioma(encontrarLang(elemento));
}
