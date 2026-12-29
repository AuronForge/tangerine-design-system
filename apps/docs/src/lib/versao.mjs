// Versão mostrada no cabeçalho (HIST-42, P7): a última release estável publicada, no formato `v0.2` (só major e minor, enquanto 0.x).
// Lida na build das releases do GitHub, nunca escrita à mão. Pré-lançamentos (`-rc.1`) não contam.
// Uma variável de deploy (`PUBLIC_VERSAO_DOCS`, como `0.2`) vence a leitura: um build congelado de uma versão antiga, feito depois de uma mais nova,
// mostraria a versão errada (ADR-0020, HIST-46).
/**
 * @param {{ tag: string }[]} releases na ordem da API (a mais nova primeiro)
 * @param {string} [fixa] valor de `PUBLIC_VERSAO_DOCS`, com ou sem `v` (`0.2` ou `v0.2`)
 * @returns {string} `v0.2`, ou texto vazio se não há release estável
 */
export function versaoDoCabecalho(releases, fixa) {
  const m0 = /^v?(\d+)\.(\d+)(?:\.\d+)?$/.exec((fixa ?? '').trim());
  if (m0) return `v${m0[1]}.${m0[2]}`;
  for (const { tag } of releases) {
    const m = /^v?(\d+)\.(\d+)\.\d+$/.exec(tag);
    if (m) return `v${m[1]}.${m[2]}`;
  }
  return '';
}
