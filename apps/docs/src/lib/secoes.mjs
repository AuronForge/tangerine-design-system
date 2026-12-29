// Seções do site (HIST-43): a barra lateral e o cabeçalho (`aria-current`) usam este mapa.
// A seção sai do primeiro segmento do caminho, sem o prefixo do idioma. "Temas" reúne páginas que vivem em outra pasta (endereços preservados, CA 4).

export const SECOES = ['guias', 'fundamentos', 'componentes', 'temas'];

/** Páginas de cada seção que não vêm do registro de componentes, na ordem do menu e da lista da página de entrada (o `slug` do conteúdo, sem idioma). */
export const PAGINAS_DA_SECAO = {
  guias: ['guias/instalacao', 'guias/instalacao-html', 'guias/instalacao-react', 'guias/instalacao-angular'],
  fundamentos: ['fundamentos/cores', 'fundamentos/tipografia', 'fundamentos/espacamento'],
  temas: ['guias/tema-a-mao'],
};

/** Páginas que moram em `guias/` mas pertencem a Temas (o endereço não muda). */
export const PAGINAS_DE_TEMAS = ['guias/tema-a-mao'];

/** Caminho da página sem o prefixo do idioma e sem barras nas pontas: `/en/guias/instalacao/` vira `guias/instalacao`. */
export function caminhoSemIdioma(caminho) {
  return caminho.replace(/^\/(en|es)(?=\/|$)/, '').replace(/^\/+|\/+$/g, '');
}

/** Seção da página (`guias`, `fundamentos`, `componentes`, `temas`) ou `''` para as páginas fora das seções (Changelog, Contribuição, Licenças, home). */
export function secaoDaRota(caminho) {
  const limpo = caminhoSemIdioma(caminho);
  if (PAGINAS_DE_TEMAS.some((p) => limpo === p || limpo.startsWith(`${p}/`))) return 'temas';
  const primeiro = limpo.split('/')[0];
  return SECOES.includes(primeiro) ? primeiro : '';
}

/** Seção de uma página pelo `id` do conteúdo (`guias/tema-a-mao`, `en/componentes/button`), o mesmo critério da rota. */
export const secaoDoId = (id) => secaoDaRota(`/${id}`);

const PREFIXO = { pt: '', en: '/en', es: '/es' };

/** Endereço da página de entrada da seção no idioma: `/en/componentes/`. */
export function rotaDaSecao(secao, idioma) {
  return `${PREFIXO[idioma]}/${secao}/`;
}
