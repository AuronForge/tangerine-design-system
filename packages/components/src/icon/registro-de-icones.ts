import type { TangerineIcon } from '@auronforge/tangerine-icons';
import { avisar } from '../registro.js';
import { ICONES_INTERNOS } from './icones-internos.js';

const NOME_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const registrados = new Map<string, TangerineIcon>();
/** Quem espera por um nome ainda não registrado. */
const ouvintes = new Map<string, Set<() => void>>();

const mesmoDesenho = (a: TangerineIcon, b: TangerineIcon): boolean =>
  a.viewBox === b.viewBox && a.paths.length === b.paths.length && a.paths.every((d, i) => d === b.paths[i]);

const ehIcone = (icone: TangerineIcon | null | undefined): icone is TangerineIcon =>
  typeof icone?.name === 'string' && typeof icone.viewBox === 'string' && Array.isArray(icone.paths) && icone.paths.every((d) => typeof d === 'string');

/**
 * Registra ícones para uso em `<tg-icon name="…">`. O primeiro registro de um nome vence: repetir o mesmo desenho é
 * silencioso, e outro desenho é ignorado com aviso em desenvolvimento. Ícones do produto levam um prefixo próprio (`meuapp-boleto`).
 */
export function registerIcons(icons: readonly TangerineIcon[]): void {
  for (const icone of icons) {
    if (!ehIcone(icone)) {
      avisar('registerIcons recebeu um item que não é um ícone ({ name, viewBox, paths }); ele foi ignorado.');
      continue;
    }
    const { name, viewBox, paths } = icone;
    if (!NOME_VALIDO.test(name)) {
      avisar(`o nome de ícone "${name}" é inválido; use kebab-case, como "meuapp-boleto". O registro foi ignorado.`);
      continue;
    }
    const existente = registrados.get(name);
    if (existente) {
      if (!mesmoDesenho(existente, icone)) avisar(`o ícone "${name}" já está registrado com outro desenho; o registro repetido foi ignorado.`);
      continue;
    }
    // Cópia: mudar o objeto depois do registro não altera o desenho.
    registrados.set(name, { name, viewBox, paths: [...paths] });
    const aguardando = ouvintes.get(name);
    ouvintes.delete(name);
    aguardando?.forEach((ouvinte) => ouvinte());
  }
}

/** Desenho registrado com o nome, se houver. Interno. */
export const obterIcone = (nome: string): TangerineIcon | undefined => registrados.get(nome);

/** Chama `ouvinte` uma vez, quando o nome for registrado. Devolve a função que cancela a espera. Interno. */
export function aoRegistrarIcone(nome: string, ouvinte: () => void): () => void {
  const doNome = ouvintes.get(nome) ?? new Set();
  ouvintes.set(nome, doNome);
  doNome.add(ouvinte);
  return () => {
    doNome.delete(ouvinte);
    if (doNome.size === 0 && ouvintes.get(nome) === doNome) ouvintes.delete(nome);
  };
}

registerIcons(ICONES_INTERNOS);
