// Teste de instalação limpa dos guias (HIST-25, CT-25.02 a CT-25.05).
// Para cada guia: empacota os pacotes do workspace, copia o exemplo para uma pasta temporária
// fora do monorepo, instala só pelos tarballs, compila e confere no navegador que o tg-button
// renderiza com o texto do exemplo. Não usa o node_modules do monorepo.
//
// Uso: node tools/testar-instalacao.mjs [html|react|angular ...]
// Variáveis: TG_CHROMIUM (caminho do Chrome/Chromium, opcional).
import { execFileSync } from "node:child_process";
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exemplos = path.join(raiz, "apps/docs/exemplos-instalacao");
const PACOTES = ["tokens", "icons", "components", "react", "angular"];
const TIPOS = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
};
const guias = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["html", "html-campo", "react", "react-formulario", "react-checkbox", "angular", "angular-formulario"];

function executar(comando, args, cwd) {
  try {
    return execFileSync(comando, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (erro) {
    throw new Error(
      `${comando} ${args.join(" ")} falhou em ${cwd}\n${erro.stdout ?? ""}\n${erro.stderr ?? ""}`,
    );
  }
}

// Empacota cada pacote do workspace (já compilado) em um tarball.
async function empacotar(destino) {
  const tarballs = {};
  for (const nome of PACOTES) {
    const saida = executar(
      "npm",
      ["pack", "--silent", "--pack-destination", destino],
      path.join(raiz, "packages", nome),
    );
    tarballs[`@auronforge/tangerine-${nome}`] = path.join(
      destino,
      saida.trim().split("\n").pop(),
    );
  }
  return tarballs;
}

// Troca os file: do exemplo pelos tarballs e fixa os pacotes internos por overrides.
async function prepararProjeto(guia, tarballs, pasta) {
  await cp(path.join(exemplos, guia), pasta, { recursive: true });
  const arquivo = path.join(pasta, "package.json");
  let pacote;
  try {
    pacote = JSON.parse(await readFile(arquivo, "utf8"));
  } catch {
    return; // HTML puro: não tem package.json
  }
  for (const nome of Object.keys(pacote.dependencies ?? {})) {
    if (tarballs[nome]) pacote.dependencies[nome] = `file:${tarballs[nome]}`;
  }
  pacote.overrides = Object.fromEntries(
    Object.entries(tarballs).map(([nome, tar]) => [nome, `file:${tar}`]),
  );
  await writeFile(arquivo, JSON.stringify(pacote, null, 2));
  executar(
    "npm",
    ["install", "--no-audit", "--no-fund", "--ignore-scripts"],
    pasta,
  );
  executar("npm", ["run", "build"], pasta);
}

// HTML puro: o guia usa a CDN; no teste as duas URLs apontam para os arquivos dos tarballs.
async function prepararHtml(guia, tarballs, pasta) {
  const origem = await mkdtemp(path.join(pasta, "tar-"));
  const pasta_tokens = path.join(origem, "tokens");
  const pasta_comp = path.join(origem, "components");
  await mkdir(pasta_tokens);
  await mkdir(pasta_comp);
  executar("tar", [
    "-xzf",
    tarballs["@auronforge/tangerine-tokens"],
    "-C",
    pasta_tokens,
    "--strip-components=1",
  ]);
  executar("tar", [
    "-xzf",
    tarballs["@auronforge/tangerine-components"],
    "-C",
    pasta_comp,
    "--strip-components=1",
  ]);
  const html = (await readFile(path.join(exemplos, guia, "index.html"), "utf8"))
    .replace(
      /https:\/\/cdn\.jsdelivr\.net\/npm\/@auronforge\/tangerine-tokens(?:@[^/]+)?\/dist\//g,
      "/tokens/dist/",
    )
    .replace(
      /https:\/\/cdn\.jsdelivr\.net\/npm\/@auronforge\/tangerine-components(?:@[^/]+)?\/dist\//g,
      "/components/dist/",
    );
  await writeFile(path.join(origem, "index.html"), html);
  return origem;
}

function servir(pasta) {
  const servidor = createServer(async (req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const arquivo = path.join(
      pasta,
      caminho.endsWith("/") ? `${caminho}index.html` : caminho,
    );
    if (!arquivo.startsWith(pasta)) return res.writeHead(403).end();
    try {
      const corpo = await readFile(arquivo);
      res
        .writeHead(200, {
          "content-type":
            TIPOS[path.extname(arquivo)] ?? "application/octet-stream",
        })
        .end(corpo);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolver) =>
    servidor.listen(0, "127.0.0.1", () => resolver(servidor)),
  );
}

async function pastaDeSaida(guia, pasta) {
  if (guia.startsWith("html")) return pasta;
  if (guia.startsWith("react")) return path.join(pasta, "dist");
  const navegador = path.join(pasta, "dist/browser");
  return (await readdir(path.join(pasta, "dist"))).includes("browser")
    ? navegador
    : path.join(pasta, "dist");
}

async function conferir(guia, pasta, navegador) {
  const servidor = await servir(pasta);
  const pagina = await navegador.newPage();
  const erros = [];
  pagina.on("pageerror", (erro) => erros.push(erro.message));
  try {
    await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`);
    const botao = pagina.getByRole("button", { name: "Salvar" });
    await botao.waitFor({ timeout: 10_000 });
    const registrado = await pagina.evaluate(() =>
      Boolean(customElements.get("tg-button")),
    );
    if (!registrado || erros.length)
      throw new Error(
        `erros de página: ${erros.join("; ") || "tg-button não registrado"}`,
      );
    if (guia === "react" || guia === "angular") {
      // O Chip removível: o evento tg-remove chega como onRemove (React) e como (tg-remove) (Angular), uma vez por clique, e quem remove é a lista.
      await pagina.getByRole("button", { name: "Remover Design" }).waitFor({ timeout: 10_000 });
      await pagina.getByRole("button", { name: "Remover Design" }).click();
      await pagina.getByRole("button", { name: "Remover Design" }).waitFor({ state: "detached", timeout: 10_000 });
      await pagina.getByRole("button", { name: "Remover Código" }).waitFor({ timeout: 10_000 });
    }
    if (guia.endsWith("-formulario") || guia === "html-campo") {
      // Os exemplos de formulário também rodam: digita no TgTextInput e envia pelo tg-button (type="submit").
      // No html-campo o valor sai do FormData, o que prova que o campo participa do formulário.
      await pagina.getByLabel("Nome").fill("Ana");
      await botao.click();
      await pagina
        .getByRole("status")
        .filter({ hasText: "Enviado: Ana" })
        .waitFor({ timeout: 10_000 });
    }
    if (guia === "html-campo") {
      // O Checkbox participa do formulário como o campo nativo: marcado, o valor sai no FormData.
      await pagina.getByLabel("Receber novidades").check();
      await botao.click();
      await pagina
        .getByRole("status")
        .filter({ hasText: "novidades: sim" })
        .waitFor({ timeout: 10_000 });
      // O Switch também: ligado, o valor sai no FormData (o clique é o do teclado e do mouse, no input nativo por baixo do trilho).
      await pagina.getByLabel("Notificações").check();
      await botao.click();
      await pagina
        .getByRole("status")
        .filter({ hasText: "notificações: sim" })
        .waitFor({ timeout: 10_000 });
      // O Radio Group também: a opção inicial sai no FormData e, depois de escolher outra (clique no tg-radio), a nova.
      await pagina.getByRole("status").filter({ hasText: "plano: basico" }).waitFor({ timeout: 10_000 });
      await pagina.locator('tg-radio[value="pro"]').click();
      await botao.click();
      await pagina
        .getByRole("status")
        .filter({ hasText: "plano: pro" })
        .waitFor({ timeout: 10_000 });
    }
    if (guia === "react-checkbox") {
      // Sem o aceite o envio é recusado e o erro aparece; com o aceite (campo controlado), o estado chega ao React Hook Form.
      await botao.click();
      await pagina.getByText("Aceite os termos para continuar").waitFor({ timeout: 10_000 });
      await pagina.getByLabel("Aceito os termos").check();
      await pagina.getByLabel("Receber novidades").check();
      await botao.click();
      await pagina
        .getByRole("status")
        .filter({ hasText: "Enviado: Aceito com novidades" })
        .waitFor({ timeout: 10_000 });
    }
  } finally {
    await pagina.close();
    servidor.close();
  }
}

const trabalho = await mkdtemp(path.join(tmpdir(), "tg-instalacao-"));
const navegador = await chromium.launch({
  executablePath: process.env.TG_CHROMIUM || undefined,
});
let falhas = 0;
try {
  const tarballs = await empacotar(trabalho);
  for (const guia of guias) {
    try {
      const pasta = path.join(trabalho, guia);
      let servida;
      if (guia.startsWith("html")) {
        servida = await prepararHtml(guia, tarballs, trabalho);
      } else {
        await prepararProjeto(guia, tarballs, pasta);
        servida = await pastaDeSaida(guia, pasta);
      }
      await conferir(guia, servida, navegador);
      console.log(
        `ok   guia ${guia}: o tg-button renderiza em instalação limpa`,
      );
    } catch (erro) {
      falhas += 1;
      console.error(`FALHA guia ${guia}: ${erro.message}`);
    }
  }
} finally {
  await navegador.close();
  await rm(trabalho, { recursive: true, force: true });
}
process.exit(falhas ? 1 : 0);
