// HIST-46 PR B (ADR-0020, item 2): qual versão congelar quando uma versão final sai.
// Regra (proposta do Arquiteto, 29/12):
// - x.y.z com z ≠ 0: nada.
// - 0.y.0 com y < 3: nada (a 0.2 é a primeira versão congelada, na 0.3.0).
// - 0.y.0 com y ≥ 3: congela 0.(y-1).
// - x.y.0 com y ≥ 1 (x ≥ 1): congela x.(y-1).
// - x.0.0 com x ≥ 1: congela a última minor da major anterior (ex.: 1.0.0 congela a última 0.x).
// Sempre a última patch final da minor escolhida.
// Uso: git tag -l 'v*' | node apps/docs/scripts/alvo-congelamento.mjs 0.3.0
// Saída: linhas `chave=valor` (congelar=true|false; minor, tag e slug quando true).

const FINAL = /^v(\d+)\.(\d+)\.(\d+)$/;

/**
 * @param {string} versao versão que sai, ex.: "0.3.0"
 * @param {string[]} tags tags existentes, ex.: ["v0.2.0", "v0.2.1-rc.1"]
 * @returns {{congelar: false, motivo: string} | {congelar: true, minor: string, tag: string, slug: string}}
 */
export function alvoDoCongelamento(versao, tags) {
  const m = versao.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return { congelar: false, motivo: `versão inválida: ${versao}` };
  const x = Number(m[1]);
  const y = Number(m[2]);
  const z = Number(m[3]);
  if (z !== 0) return { congelar: false, motivo: `${versao} não é x.y.0` };
  if (x === 0 && y < 3) return { congelar: false, motivo: `${versao}: a 0.2 é a primeira versão congelada, na 0.3.0` };

  const finais = tags
    .map((t) => t.trim().match(FINAL))
    .filter(Boolean)
    .map((r) => ({ a: Number(r[1]), b: Number(r[2]), c: Number(r[3]) }));

  let maior;
  let menor;
  if (y === 0) {
    // x.0.0: a última minor da major anterior.
    maior = x - 1;
    const candidatas = finais.filter((v) => v.a === maior);
    if (candidatas.length === 0) throw new Error(`Não há tag final v${maior}.*.* para congelar.`);
    const ultima = candidatas.reduce((p, v) => (v.b > p.b || (v.b === p.b && v.c > p.c) ? v : p));
    menor = ultima.b;
  } else {
    maior = x;
    menor = y - 1;
  }
  const candidatas = finais.filter((v) => v.a === maior && v.b === menor);
  if (candidatas.length === 0) throw new Error(`Não há tag final v${maior}.${menor}.* para congelar.`);
  const patch = Math.max(...candidatas.map((v) => v.c));
  return {
    congelar: true,
    minor: `${maior}.${menor}`,
    tag: `v${maior}.${menor}.${patch}`,
    slug: `v${maior}-${menor}`,
  };
}

async function main() {
  const versao = process.argv[2];
  if (!versao) {
    console.error('Uso: git tag -l \'v*\' | node apps/docs/scripts/alvo-congelamento.mjs <versao>');
    process.exit(2);
  }
  const { readFileSync } = await import('node:fs');
  const tags = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  const alvo = alvoDoCongelamento(versao, tags);
  if (!alvo.congelar) {
    console.log('congelar=false');
    console.log(`motivo=${alvo.motivo}`);
    return;
  }
  console.log('congelar=true');
  console.log(`minor=${alvo.minor}`);
  console.log(`tag=${alvo.tag}`);
  console.log(`slug=${alvo.slug}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
