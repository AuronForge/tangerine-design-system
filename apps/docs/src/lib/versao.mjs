// Versão mostrada no cabeçalho (HIST-42, P7): a última release estável publicada, no formato `v0.2` (só major e minor, enquanto 0.x).
// Lida na build das releases do GitHub, nunca escrita à mão. Pré-lançamentos (`-rc.1`) não contam.
/**
 * @param {{ tag: string }[]} releases na ordem da API (a mais nova primeiro)
 * @returns {string} `v0.2`, ou texto vazio se não há release estável
 */
export function versaoDoCabecalho(releases) {
  for (const { tag } of releases) {
    const m = /^v?(\d+)\.(\d+)\.\d+$/.exec(tag);
    if (m) return `v${m[1]}.${m[2]}`;
  }
  return '';
}
