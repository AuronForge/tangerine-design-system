// Gera os adaptadores React e Angular a partir do custom-elements.json (ADR-0006/0007, HIST-20).
// Uso: node tools/gerar-adaptadores.mjs [--verificar]
// Sem flag, escreve packages/react/src/generated e packages/angular/src/generated.
// Com --verificar, não escreve: sai com erro se os arquivos versionados diferirem do que o manifesto produz.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CABECALHO = '// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.\n';

/** Eventos `tg-*` aceitos, por contrato: `tg-remove` do `tg-chip` (DA-49, HIST-39). */
const EVENTOS_TG_PERMITIDOS = ['tg-remove'];

/** Nome da propriedade React de um evento: `change` vira `onChange` e `tg-remove` vira `onRemove`. */
const propriedadeDeEvento = (nome) => `on${nome.replace(/^tg-/, '').replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}`;

/** Lê o manifesto e devolve os elementos personalizados: tag, classe e API pública (propriedades e atributos). */
export function lerElementos(manifesto) {
  const elementos = [];
  for (const modulo of manifesto.modules ?? []) {
    for (const declaracao of modulo.declarations ?? []) {
      if (declaracao.kind !== 'class' || !declaracao.customElement || !declaracao.tagName) continue;
      // DA-08: evento `tg-*` (customizado) segue proibido, com a única exceção do `tg-remove` do Chip (DA-49). Os eventos nativos
      // (`input`, `change`) dos campos e do Chip são documentados com `@fires`.
      const proprio = (declaracao.events ?? []).find((ev) => ev.name.startsWith('tg-') && !EVENTOS_TG_PERMITIDOS.includes(ev.name));
      if (proprio) throw new Error(`${declaracao.name} declara o evento ${proprio.name}; eventos tg-* são proibidos (DA-08).`);
      const propriedades = (declaracao.members ?? [])
        .filter((m) => m.kind === 'field' && m.privacy === 'public' && !m.static && m.attribute)
        .map((m) => ({ nome: m.name, atributo: m.attribute }));
      elementos.push({
        classe: declaracao.name,
        tag: declaracao.tagName,
        propriedades,
        formulario: declaracao.formulario,
        // Campo cujo valor é uma lista (Checkbox Group): a diretiva Angular não pode tipá-lo como `string`.
        valorEmLista: (declaracao.members ?? []).some((m) => m.name === declaracao.formulario?.valor && m.type?.text?.endsWith('[]')),
        eventos: (declaracao.events ?? []).map((ev) => ev.name).sort(),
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
    if (e.eventos.length) {
      // Elemento com eventos que não é campo (o Chip): cada evento do manifesto vira uma propriedade `on<Nome>`.
      const mapa = e.eventos.map((ev) => `${propriedadeDeEvento(ev)}: '${ev}' as EventName<EventoDe${e.classe}>`).join(', ');
      arquivos[`packages/react/src/generated/${arquivoDe(e.tag)}.ts`] =
        `${CABECALHO}import { createComponent, type EventName } from '@lit/react';\nimport React from 'react';\nimport { ${e.classe} as ${e.classe}Elemento } from '@auronforge/tangerine-components';\n\n` +
        `/** Evento do elemento: \`currentTarget\` é o elemento. */\ntype EventoDe${e.classe} = Event & { currentTarget: ${e.classe}Elemento };\n\n` +
        `/** Adaptador React de <${e.tag}>. Eventos: ${e.eventos.map((ev) => `\`${propriedadeDeEvento(ev)}\` (${ev})`).join(', ')}. */\n` +
        `export const ${e.classe} = createComponent({ tagName: '${e.tag}', elementClass: ${e.classe}Elemento, react: React, events: { ${mapa} } });\n`;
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
  arquivos['packages/angular/src/generated/acessores.ts'] = gerarAcessoresAngular(elementos);
  arquivos['packages/react/src/generated/index.ts'] =
    `${CABECALHO}${elementos.map((e) => `export { ${e.classe} } from './${arquivoDe(e.tag)}.js';\n`).join('')}`;
  return arquivos;
}

/** Seletores de uma diretiva de campo: Forms (`formControlName`, `formControl`, `ngModel`) e a propriedade, para o `[(valor)]` sem Forms (DA-47c). */
const seletores = (tags, propriedade) =>
  tags.flatMap((tag) => [`${tag}[formControlName]`, `${tag}[formControl]`, `${tag}[ngModel]`, `${tag}[${propriedade}]`]).join(', ');

/**
 * Diretivas Angular dos campos (DA-39, DA-47c), geradas das tags `@formValue` e `@formEvent`:
 * `TgValueAccessor` (propriedade `value`, evento `input`, saída `valueChange`) e `TgCheckedAccessor` (`checked`, evento `change`, saída `checkedChange`).
 * Cada classe só existe se algum elemento do manifesto a usa.
 */
export function gerarAcessoresAngular(elementos) {
  const campos = elementos.filter((e) => e.formulario?.valor);
  const grupos = [
    { classe: 'TgValueAccessor', propriedade: 'value', saida: 'valueChange', tipo: 'string', vazio: "''" },
    { classe: 'TgCheckedAccessor', propriedade: 'checked', saida: 'checkedChange', tipo: 'boolean', vazio: 'false' },
  ];
  // Com um campo de lista no grupo, o valor da diretiva é `any`: `string | string[]` quebraria o `[(value)]` de quem usa `string`.
  const usados = grupos
    .map((g) => ({ ...g, tags: campos.filter((e) => e.formulario.valor === g.propriedade) }))
    .map((g) => ({ ...g, tipo: g.tags.some((e) => e.valorEmLista) ? 'any' : g.tipo }))
    .filter((g) => g.tags.length);
  const cabecalho =
    `${CABECALHO}import { Directive, DoCheck, ElementRef, Injector, forwardRef, inject, output } from '@angular/core';\n` +
    `import { ControlContainer, ControlValueAccessor, NG_VALUE_ACCESSOR, NgControl } from '@angular/forms';\n\n` +
    `/** Campo do Tangerine como a diretiva o enxerga: a propriedade do valor e o que o formulário escreve. */\n` +
    `type CampoTangerine = HTMLElement & { value?: string; checked?: boolean; disabled: boolean; invalid: boolean };\n\n`;
  const classes = usados.map((g) => {
    // Cada elemento escuta o seu evento (`@formEvent`): o Text Input, o `input`; o Radio Group, o `change`. Com mais de um evento no grupo,
    // a diretiva escuta todos e só age no do elemento em que está (senão o Radio Group emitiria duas vezes: `input` e `change`).
    const eventoDe = (e) => e.formulario.evento ?? 'input';
    const eventos = [...new Set(g.tags.map(eventoDe))];
    const evento = eventos[0];
    const varios = eventos.length > 1;
    const porTag = `{ ${g.tags.map((e) => `${JSON.stringify(e.tag)}: ${JSON.stringify(eventoDe(e))}`).join(', ')} }`;
    const descricaoDoEvento = varios ? `o evento de cada elemento (${g.tags.map((e) => `\`${eventoDe(e)}\` no \`<${e.tag}>\``).join(', ')})` : `o evento \`${evento}\` do elemento`;
    return (
      `/**\n * Integra ${g.tags.map((e) => `\`<${e.tag}>\``).join(', ')} com \`formControl\`, \`formControlName\` e \`ngModel\` (ControlValueAccessor).\n` +
      ` * Sem Forms, a saída \`${g.saida}\` faz o \`[(${g.propriedade})]\` funcionar: ela só repassa ${descricaoDoEvento}, sem criar evento novo no DOM.\n` +
      ` * Com um controle, escreve \`invalid\` no campo quando o controle é inválido e foi tocado ou o formulário foi enviado.\n */\n` +
      `@Directive({\n  selector: ${JSON.stringify(seletores(g.tags.map((e) => e.tag), g.propriedade))},\n  standalone: true,\n` +
      `  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ${g.classe}), multi: true }],\n` +
      (varios
        ? `  host: { ${eventos.map((ev) => `'(${ev})': "aoEvento('${ev}')"`).join(', ')}, '(focusout)': 'aoTocar()' },\n})\n`
        : `  host: { '(${evento})': 'aoAlterar()', '(focusout)': 'aoTocar()' },\n})\n`) +
      `export class ${g.classe} implements ControlValueAccessor, DoCheck {\n` +
      `  private readonly elemento = inject<ElementRef<CampoTangerine>>(ElementRef).nativeElement;\n` +
      `  private readonly injetor = inject(Injector);\n` +
      `  /** Valor atual do campo, a cada ${varios ? 'evento do elemento' : `\`${evento}\``}. */\n  readonly ${g.saida} = output<${g.tipo}>();\n` +
      `  private aoMudar: (valor: ${g.tipo}) => void = () => undefined;\n  private aoTocarRegistrado: () => void = () => undefined;\n\n` +
      `  writeValue(valor: ${g.tipo} | null): void {\n    this.elemento.${g.propriedade} = valor ?? ${g.vazio};\n  }\n` +
      `  registerOnChange(fn: (valor: ${g.tipo}) => void): void {\n    this.aoMudar = fn;\n  }\n` +
      `  registerOnTouched(fn: () => void): void {\n    this.aoTocarRegistrado = fn;\n  }\n` +
      `  setDisabledState(desabilitado: boolean): void {\n    this.elemento.disabled = desabilitado;\n  }\n\n` +
      (varios
        ? `  private readonly eventoDoElemento = ${porTag}[this.elemento.localName];\n  /** @internal */\n  aoEvento(tipo: string): void {\n    if (tipo === this.eventoDoElemento) this.aoAlterar();\n  }\n`
        : '') +
      `  /** @internal */\n  aoAlterar(): void {\n    const valor = this.elemento.${g.propriedade} as ${g.tipo};\n    this.aoMudar(valor);\n    this.${g.saida}.emit(valor);\n  }\n` +
      `  /** @internal */\n  aoTocar(): void {\n    this.aoTocarRegistrado();\n  }\n\n` +
      `  /** Com um controle, o erro aparece quando o controle é inválido e foi tocado ou o formulário foi enviado (o \`:user-invalid\` do Angular). */\n` +
      `  ngDoCheck(): void {\n    const controle = this.injetor.get(NgControl, null, { optional: true, self: true })?.control;\n    if (!controle || !('invalid' in this.elemento)) return; // o Switch não tem \`invalid\`\n` +
      `    const formulario = this.injetor.get(ControlContainer, null, { optional: true })?.formDirective as { submitted?: boolean } | null | undefined;\n` +
      `    const invalido = !!controle.invalid && (controle.touched || !!formulario?.submitted);\n    if (this.elemento.invalid !== invalido) this.elemento.invalid = invalido;\n  }\n}\n`
    );
  });
  return `${cabecalho}${classes.join('\n')}`;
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
