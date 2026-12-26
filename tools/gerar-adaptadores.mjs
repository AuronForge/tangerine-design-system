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
      // DA-08: evento `tg-*` (customizado) segue proibido. Os eventos nativos (`input`, `change`) dos campos são documentados com `@fires`.
      const proprio = (declaracao.events ?? []).find((ev) => ev.name.startsWith('tg-'));
      if (proprio) throw new Error(`${declaracao.name} declara o evento ${proprio.name}; eventos tg-* são proibidos (DA-08).`);
      const propriedades = (declaracao.members ?? [])
        .filter((m) => m.kind === 'field' && m.privacy === 'public' && !m.static && m.attribute)
        .map((m) => ({ nome: m.name, atributo: m.attribute }));
      elementos.push({
        classe: declaracao.name,
        tag: declaracao.tagName,
        propriedades,
        formulario: declaracao.formulario,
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
    if (e.formulario) {
      // Campo de formulário (@formValue/@formEvent): `onInput` e `onChange` mapeados, e o controlado de verdade por cima (DA-47b, D2).
      const { valor } = e.formulario;
      arquivos[`packages/react/src/generated/${arquivoDe(e.tag)}.ts`] =
        `${CABECALHO}import { createComponent, type EventName } from '@lit/react';\nimport React from 'react';\nimport { ${e.classe} as ${e.classe}Elemento } from '@auronforge/tangerine-components';\nimport { controlarCampo } from '../campo-controlado.js';\n\n` +
        `/** Evento do campo: \`currentTarget\` é o elemento, para \`e.currentTarget.${valor}\`. */\ntype EventoDoCampo = Event & { currentTarget: ${e.classe}Elemento };\n\n` +
        `const ${e.classe}Base = createComponent({\n  tagName: '${e.tag}',\n  elementClass: ${e.classe}Elemento,\n  react: React,\n  events: { onInput: 'input' as EventName<EventoDoCampo>, onChange: 'change' as EventName<EventoDoCampo> },\n});\n\n` +
        `/**\n * Adaptador React de <${e.tag}>. \`onInput\` dispara a cada alteração e \`onChange\`, na confirmação (como na web, não como o \`onChange\` do React).\n * Com \`${valor}\`, o campo é controlado: mostra sempre o estado do React (atualize-o no \`onInput\`). Sem \`${valor}\`, é não controlado.\n */\n` +
        `export const ${e.classe} = controlarCampo(${e.classe}Base, '${valor}', ['input', 'change']);\n`;
      continue;
    }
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
    `${CABECALHO}${elementos.map((e) => `export { ${e.classe} } from './${arquivoDe(e.tag)}.js';\n`).join('')}`;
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
