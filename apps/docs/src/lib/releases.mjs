// Lê as releases do repositório na API do GitHub, no build da docs (HIST-27, X3). O CHANGELOG.md da raiz sai das mesmas releases, por gerar-changelog.mjs.
import { readFile } from 'node:fs/promises';
import { Marked } from 'marked';

const REPOSITORIO = 'AuronForge/tangerine-design-system';
const POR_PAGINA = 100;

/**
 * @typedef {{ tag: string, corpo: string, url: string }} Release
 */

/** Falha de leitura das releases. O build deve parar, nunca gerar uma lista vazia. */
export class ErroDeReleases extends Error {}

async function lerPaginaDaApi(pagina, buscar, comToken = true) {
  const url = `https://api.github.com/repos/${REPOSITORIO}/releases?per_page=${POR_PAGINA}&page=${pagina}`;
  const cabecalhos = { Accept: 'application/vnd.github+json', 'User-Agent': 'tangerine-docs-build' };
  // O token é opcional: só eleva o limite de requisições no CI.
  if (comToken && process.env.GITHUB_TOKEN) cabecalhos.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  let resposta;
  try {
    resposta = await buscar(url, { headers: cabecalhos });
  } catch (erro) {
    throw new ErroDeReleases(`Não consegui ler as releases em ${url}: ${erro instanceof Error ? erro.message : erro}`);
  }
  // Um token inválido não pode derrubar a leitura de um repositório público: tenta de novo sem ele.
  if (resposta.status === 401 && comToken && process.env.GITHUB_TOKEN) return lerPaginaDaApi(pagina, buscar, false);
  if (!resposta.ok) throw new ErroDeReleases(`A API de releases respondeu ${resposta.status} em ${url}. O changelog não pode ser gerado sem ela.`);
  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new ErroDeReleases(`A API de releases devolveu um corpo que não é JSON em ${url}. O changelog não pode ser gerado sem ela.`);
  }
  if (!Array.isArray(dados)) throw new ErroDeReleases(`Resposta inesperada da API de releases em ${url}.`);
  return dados;
}

// Arquivo local com a resposta da API (TG_RELEASES_JSON): uma lista de releases ou uma lista de páginas. Serve aos testes e ao uso sem rede.
async function lerPaginasDoArquivo(caminho) {
  let dados;
  try {
    dados = JSON.parse(await readFile(caminho, 'utf8'));
  } catch (erro) {
    throw new ErroDeReleases(`Não consegui ler ${caminho}: ${erro instanceof Error ? erro.message : erro}`);
  }
  if (!Array.isArray(dados)) throw new ErroDeReleases(`${caminho} deve conter uma lista de releases ou uma lista de páginas.`);
  return dados.length > 0 && dados.every(Array.isArray) ? dados : [dados];
}

/**
 * Todas as releases publicadas, na ordem da API, lendo página a página até vir uma vazia.
 * @param {{ buscar?: typeof fetch, arquivo?: string }} [opcoes]
 * @returns {Promise<Release[]>}
 */
export async function lerReleases({ buscar = fetch, arquivo = process.env.TG_RELEASES_JSON } = {}) {
  const brutas = [];
  if (arquivo) {
    for (const pagina of await lerPaginasDoArquivo(arquivo)) brutas.push(...pagina);
  } else {
    for (let pagina = 1; ; pagina += 1) {
      const dados = await lerPaginaDaApi(pagina, buscar);
      if (dados.length === 0) break;
      brutas.push(...dados);
    }
  }
  return brutas
    .filter((r) => !r.draft)
    .map((r) => ({ tag: String(r.tag_name), corpo: typeof r.body === 'string' ? r.body : '', url: String(r.html_url ?? '') }));
}

let leituraDoBuild;
/** As releases do build, lidas uma só vez: as três páginas do Changelog (pt, en, es) dividem a mesma leitura, em vez de pedir à API três vezes. */
export function lerReleasesDoBuild() {
  leituraDoBuild ??= lerReleases().catch((erro) => {
    leituraDoBuild = undefined;
    throw erro;
  });
  return leituraDoBuild;
}

/** Markdown do corpo de uma release em HTML, com os títulos um nível abaixo do título da release. */
export function renderizarCorpo(corpo) {
  if (corpo.trim() === '') return '';
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      // HTML cru do corpo (escrito por quem publica a release) é mostrado como texto, nunca interpretado.
      html({ text }) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      },
      // Só links http, https, mailto e relativos: `javascript:` e afins viram texto, sem href.
      link({ href, title, tokens }) {
        const texto = this.parser.parseInline(tokens);
        if (!/^(https?:|mailto:|[/#.?]|[^:]*$)/i.test(String(href).trim())) return texto;
        const t = title ? ` title="${String(title).replace(/"/g, '&quot;')}"` : '';
        return `<a href="${String(href).replace(/"/g, '&quot;')}"${t}>${texto}</a>`;
      },
      // Imagens do corpo não são buscadas pelo navegador do leitor (evita rastreio por URL externa): fica o texto alternativo.
      image({ text }) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      },
      heading({ tokens, depth }) {
        const nivel = Math.min(6, Math.max(3, depth + 1));
        return `<h${nivel}>${this.parser.parseInline(tokens)}</h${nivel}>\n`;
      },
    },
  });
  return marked.parse(corpo, { async: false });
}
