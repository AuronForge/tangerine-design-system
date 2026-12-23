// Gera os adaptadores React e Angular a partir do custom-elements.json (ADR-0006/0007, HIST-20).
// Uso: node tools/gerar-adaptadores.mjs [--verificar]
// Sem flag, escreve packages/react/src/generated e packages/angular/src/generated.
// Com --verificar, não escreve: sai com erro se os arquivos versionados diferirem do que o manifesto produz.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CABECALHO = '// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.\n';

/** Lê o manifesto e devolve os elementos personalizados: tag, classe e API pública (propriedades e atributos). */
export function lerElementos(manifesto) {
  const elementos = [];
  for (const modulo of manifesto.modules ?? []) {
    for (const declaracao of modulo.declarations ?? []) {
      if (declaracao.kind !== 'class' || !declaracao.customElement || !declaracao.tagName) continue;
      if (declaracao.events?.length) {
        throw new Error(`${declaracao.name} declara eventos no manifesto; o Button não tem evento customizado (HIST-18, CA5).`);
      }
      const propriedades = (declaracao.members ?? [])
        .filter((m) => m.kind === 'field' && m.privacy === 'public' && !m.static && m.attribute)
        .map((m) => ({ nome: m.name, atributo: m.attribute }));
      elementos.push({
        classe: declaracao.name,
        tag: declaracao.tagName,
        propriedades,
        slots: (declaracao.slots ?? []).map((s) => s.name),
        partes: (declaracao.cssParts ?? []).map((p) => p.name),
      });
    }
  }
  return elementos.sort((a, b) => a.tag.localeCompare(b.tag));
}

const arquivoDe = (tag) => tag;
const lista = (itens) => `[${itens.map((i) => JSON.stringify(i)).join(', ')}]`;

/** Texto dos arquivos gerados, por caminho relativo à raiz do repositório. */
export function gerarArquivos(elementos) {
  const arquivos = {};
  for (const e of elementos) {
    arquivos[`packages/react/src/generated/${arquivoDe(e.tag)}.ts`] =
      `${CABECALHO}import { createComponent } from '@lit/react';\nimport React from 'react';\nimport { ${e.classe} as ${e.classe}Elemento } from '@auronforge/tangerine-components';\n\n` +
      `/** Adaptador React de <${e.tag}>. O \`click\` é o nativo do elemento; não há evento customizado. */\n` +
      `export const ${e.classe} = createComponent({ tagName: '${e.tag}', elementClass: ${e.classe}Elemento, react: React });\n`;
  }
  const meta = (e) =>
    `  { classe: ${JSON.stringify(e.classe)}, tag: ${JSON.stringify(e.tag)}, propriedades: ${lista(e.propriedades.map((p) => p.nome))}, atributos: ${lista(e.propriedades.map((p) => p.atributo))}, slots: ${lista(e.slots)}, partes: ${lista(e.partes)} },\n`;
  const manifestoTs = `${CABECALHO}/** API pública de cada elemento, como declarada no manifesto. */\nexport const ELEMENTOS_TANGERINE = [\n${elementos.map(meta).join('')}] as const;\n`;
  arquivos['packages/react/src/generated/elementos.ts'] = manifestoTs;
  arquivos['packages/angular/src/generated/elementos.ts'] = manifestoTs;
  arquivos['packages/react/src/generated/index.ts'] =
    `${CABECALHO}${elementos.map((e) => `export { ${e.classe} } from './${arquivoDe(e.tag)}.js';\n`).join('')}export { ELEMENTOS_TANGERINE } from './elementos.js';\n`;
  return arquivos;
}

export async function carregarManifesto() {
  // TG_MANIFESTO só existe para os testes simularem um manifesto diferente.
  const arquivo = process.env.TG_MANIFESTO ?? path.join(raiz, 'packages/components/dist/custom-elements.json');
  return JSON.parse(await readFile(arquivo, 'utf8'));
}

/** Devolve os caminhos que diferem do que está no disco. */
export async function arquivosDesatualizados(arquivos) {
  const diferentes = [];
  for (const [caminho, texto] of Object.entries(arquivos)) {
    const atual = await readFile(path.join(raiz, caminho), 'utf8').catch(() => null);
    if (atual !== texto) diferentes.push(caminho);
  }
  return diferentes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arquivos = gerarArquivos(lerElementos(await carregarManifesto()));
  if (process.argv.includes('--verificar')) {
    const diferentes = await arquivosDesatualizados(arquivos);
    if (diferentes.length) {
      console.error(`Adaptadores desatualizados em relação ao manifesto:\n${diferentes.map((c) => `  ${c}`).join('\n')}\nRode: node tools/gerar-adaptadores.mjs`);
      process.exit(1);
    }
    console.log('Adaptadores em dia com o manifesto.');
  } else {
    for (const [caminho, texto] of Object.entries(arquivos)) {
      await mkdir(path.dirname(path.join(raiz, caminho)), { recursive: true });
      await writeFile(path.join(raiz, caminho), texto);
    }
    console.log(`Gerados ${Object.keys(arquivos).length} arquivos.`);
  }
}
