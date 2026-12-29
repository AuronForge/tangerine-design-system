// Página de componente em abas (HIST-45, DA-51): cada aba é uma página com endereço próprio, ligada por links de navegação (sem role="tab").
// A Visão geral fica em `/componentes/<nome>/` (o endereço de sempre) e as outras em `/componentes/<nome>/<aba>/`.
import { COMPONENTES } from './componentes.mjs';
import { caminhoSemIdioma } from './secoes.mjs';

/** As abas, na ordem. `visao` é a página do próprio componente. */
export const ABAS = ['visao', 'exemplos', 'api', 'acessibilidade'];

/** Componentes que já têm as quatro abas (o registro marca `abas: true`). */
export const COM_ABAS = () => COMPONENTES.filter((c) => c.abas).map((c) => c.slug);

/**
 * Aba da rota: `{ slug, aba }` se a rota é de um componente com abas, senão `null`.
 * @param {string} caminho `/en/componentes/button/api/`, por exemplo
 */
export function abaDaRota(caminho) {
  const [raiz, slug, aba, resto] = caminhoSemIdioma(caminho).split('/');
  if (raiz !== 'componentes' || !COM_ABAS().includes(slug) || resto !== undefined) return null;
  if (aba === undefined) return { slug, aba: 'visao' };
  return ABAS.includes(aba) && aba !== 'visao' ? { slug, aba } : null;
}

/** Endereço de uma aba no idioma (`prefixo` é `''`, `/en` ou `/es`). */
export const rotaDaAba = (prefixo, slug, aba) => `${prefixo}/componentes/${slug}/${aba === 'visao' ? '' : `${aba}/`}`;
