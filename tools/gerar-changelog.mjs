// Atualiza o CHANGELOG.md da raiz a partir das GitHub Releases, que o Nx Release gera dos commits.
// Uso: node tools/gerar-changelog.mjs <releases.json>
//   <releases.json>: resposta de `gh api repos/<dono>/<repo>/releases --paginate --slurp`.
// - Só versões finais entram; as RCs ficam nas GitHub Releases.
// - Versão nova ganha uma seção com o corpo da release, sem o que não chega aos pacotes (docs, storybook, ferramentas).
// - Seção que já existe mantém o texto: "em validação" só troca pela data quando a versão final sai.
// Chamado por .github/workflows/changelog.yml, que abre o PR. Rodar de novo sem release nova não muda o arquivo.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const REPOSITORIO = 'https://github.com/AuronForge/tangerine-design-system';
const ESCOPOS_FORA_DOS_PACOTES = new Set(['docs', 'storybook', 'release', 'tools', 'ci']);
const SEM_MUDANCAS = 'Sem mudanças para quem usa os pacotes.';

const comparar = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};

/** Tira o número da história; uma tag solta no título do commit, como <tg-icon>, sumiria na página e vira código. */
function limparItem(linha) {
  return linha
    .replace(/ ?\(HIST-\d+\)/g, '')
    .replace(/^- ⚠️ +/u, '- ⚠️ ')
    .replace(/(?<!`)<(\/?[a-z][\w-]*)>/g, '`<$1>`');
}

/** Corpo de uma GitHub Release (formato do Nx Release) como texto de uma seção do CHANGELOG.md. */
export function resumirCorpo(corpo) {
  const grupos = [];
  let manter = false;
  for (const linha of corpo.replaceAll('\r', '').split('\n')) {
    const titulo = /^### (.+)$/.exec(linha);
    if (titulo) {
      grupos.push({ titulo: /breaking/i.test(titulo[1]) ? 'Quebras' : titulo[1].trim(), linhas: [] });
      manter = false;
      continue;
    }
    const grupo = grupos.at(-1);
    if (!grupo) continue;
    if (linha.startsWith('- ')) {
      const escopos = /^- (?:⚠️\s*)?\*\*([^*]+):\*\*/u.exec(linha)?.[1].split(',').map((e) => e.trim()) ?? [];
      manter = grupo.titulo === 'Quebras' || escopos.length === 0 || escopos.some((e) => !ESCOPOS_FORA_DOS_PACOTES.has(e));
      if (manter) grupo.linhas.push(limparItem(linha));
    } else if (manter && /^\s+\S/.test(linha)) {
      grupo.linhas.push(linha); // continuação do item, como o passo de migração de uma quebra
    }
  }
  // As quebras vêm primeiro: é o que o consumidor precisa ler antes de atualizar.
  const comItens = grupos.filter((g) => g.linhas.length > 0).sort((a, b) => Number(b.titulo === 'Quebras') - Number(a.titulo === 'Quebras'));
  return comItens.length === 0 ? SEM_MUDANCAS : comItens.map((g) => `### ${g.titulo}\n\n${g.linhas.join('\n')}`).join('\n\n');
}

/** CHANGELOG.md atualizado com as releases finais. */
export function atualizarChangelog(atual, releases) {
  const semLinks = atual.replace(/^\[[^\]]+\]: .*\n?/gm, '').trimEnd();
  const [cabecalho, ...blocos] = semLinks.split(/^(?=## )/m);
  const secoes = new Map();
  for (const bloco of blocos) {
    const m = /^## \[(\d+\.\d+\.\d+)\] - (.+)\n?/.exec(bloco);
    if (!m) throw new Error(`Seção fora do formato no CHANGELOG.md: ${bloco.split('\n')[0]}`);
    secoes.set(m[1], { data: m[2].trim(), texto: bloco.slice(m[0].length).trim() });
  }
  for (const release of releases) {
    const versao = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name)?.[1];
    if (!versao || release.draft || release.prerelease) continue;
    const texto = secoes.get(versao)?.texto ?? resumirCorpo(release.body ?? '');
    secoes.set(versao, { data: release.published_at.slice(0, 10), texto });
  }
  const versoes = [...secoes.keys()].sort(comparar);
  const corpo = versoes.map((v) => `## [${v}] - ${secoes.get(v).data}\n\n${secoes.get(v).texto}`);
  const links = versoes.map((v, i) => {
    const anterior = versoes[i + 1];
    if (!anterior) return `[${v}]: ${REPOSITORIO}/releases/tag/v${v}`;
    // Sem a tag final, a comparação vai até o ramo da entrega.
    return `[${v}]: ${REPOSITORIO}/compare/v${anterior}...${secoes.get(v).data === 'em validação' ? 'release' : `v${v}`}`;
  });
  return `${[cabecalho.trim(), ...corpo, links.join('\n')].join('\n\n')}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origem = process.argv[2];
  if (!origem) {
    console.error('Uso: node tools/gerar-changelog.mjs <releases.json>');
    process.exit(2);
  }
  const releases = JSON.parse(await readFile(origem, 'utf8')).flat();
  // Uma lista vazia seria erro de leitura, nunca o estado real do repositório.
  if (releases.length === 0) throw new Error(`${origem} não tem nenhuma release.`);
  const arquivo = new URL('../CHANGELOG.md', import.meta.url);
  const atual = await readFile(arquivo, 'utf8');
  const novo = atualizarChangelog(atual, releases);
  if (novo !== atual) await writeFile(arquivo, novo);
  console.log(novo === atual ? 'CHANGELOG.md já está atualizado.' : 'CHANGELOG.md atualizado.');
}
