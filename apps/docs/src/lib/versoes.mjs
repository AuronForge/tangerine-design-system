// Versões da documentação (HIST-46, PR A): a lista que alimenta o seletor do cabeçalho e o /versoes.json.
// Sai das releases do GitHub, nunca escrita à mão. A partir da 0.2 (ADR-0020) cada minor anterior à atual ganha um site congelado (PR B).
// `next` é o ambiente de validação (push em `release`); a produção é a minor estável mais nova.

export const PRODUCAO = 'https://tangerine-docs.pages.dev';
export const PROXIMA = 'https://release.tangerine-docs.pages.dev';
const PRIMEIRA_CONGELADA = [0, 2];

/** Endereço do site congelado de uma minor: `tangerine-docs-v0-2` para a 0.2 (o nome que o job de congelamento cria). */
export const urlCongelada = (major, minor) => `https://tangerine-docs-v${major}-${minor}.pages.dev`;

/**
 * @typedef {{ rotulo: string, url: string, estado: 'atual' | 'proxima' | 'congelada' }} Versao
 * @param {{ tag: string }[]} releases
 * @returns {Versao[]} a atual, a `next` e as congeladas (da mais nova para a mais antiga)
 */
export function listaDeVersoes(releases) {
  const minors = new Map();
  for (const { tag } of releases) {
    const m = /^v?(\d+)\.(\d+)\.\d+$/.exec(tag);
    if (m) minors.set(`${m[1]}.${m[2]}`, [Number(m[1]), Number(m[2])]);
  }
  const ordem = [...minors.entries()].sort(([, a], [, b]) => b[0] - a[0] || b[1] - a[1]);
  const lista = [];
  if (ordem.length > 0) lista.push({ rotulo: ordem[0][0], url: PRODUCAO, estado: 'atual' });
  lista.push({ rotulo: 'next', url: PROXIMA, estado: 'proxima' });
  for (const [rotulo, [major, minor]] of ordem.slice(1)) {
    const desdeAPrimeira = major > PRIMEIRA_CONGELADA[0] || (major === PRIMEIRA_CONGELADA[0] && minor >= PRIMEIRA_CONGELADA[1]);
    if (desdeAPrimeira) lista.push({ rotulo, url: urlCongelada(major, minor), estado: 'congelada' });
  }
  return lista;
}

/** Rotas (`/componentes/button/`) de uma pasta `dist`, dadas as páginas `index.html` relativas a ela. */
export function rotasDasPaginas(arquivos) {
  return arquivos
    .filter((a) => a.endsWith('index.html') && a !== '404.html')
    .map((a) => `/${a.replace(/index\.html$/, '')}`)
    .sort();
}
