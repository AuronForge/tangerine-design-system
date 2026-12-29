// Menu lateral por seção (HIST-43, P3): o Starlight monta uma barra só, com todas as seções. Aqui ela fica só com o grupo da seção da página,
// e as páginas fora das seções (Changelog, Contribuição, Licenças) ficam sem barra lateral, com o índice "Nesta página" mantido.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

type Link = { type: 'link'; isCurrent: boolean };
type Grupo = { type: 'group'; entries: Entrada[] };
type Entrada = Link | Grupo;
/** O pedaço de `starlightRoute` que este arquivo mexe (o tipo do Starlight não chega aqui sem os tipos do Astro). */
interface Rota {
  sidebar: Entrada[];
  hasSidebar: boolean;
  pagination: { prev?: Link; next?: Link };
}

const temAtual = (entradas: Entrada[]): boolean => entradas.some((e) => (e.type === 'link' ? e.isCurrent : temAtual(e.entries)));
const links = (entradas: Entrada[]): Link[] => entradas.flatMap((e) => (e.type === 'link' ? [e] : links(e.entries)));

export const onRequest = defineRouteMiddleware((context) => {
  const rota = (context.locals as unknown as { starlightRoute: Rota }).starlightRoute;
  const secao = rota.sidebar.find((e): e is Grupo => e.type === 'group' && temAtual(e.entries));
  if (!secao) {
    rota.sidebar = [];
    rota.hasSidebar = false;
    rota.pagination = {};
    return;
  }
  rota.sidebar = secao.entries;
  // Anterior e próxima só dentro da seção (o Starlight as calcularia sobre o menu inteiro).
  const planas = links(secao.entries);
  const i = planas.findIndex((l) => l.isCurrent);
  rota.pagination = { prev: i > 0 ? planas[i - 1] : undefined, next: i > -1 ? planas[i + 1] : undefined };
});
