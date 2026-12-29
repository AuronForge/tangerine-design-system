import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { PAGINAS_DA_SECAO } from './src/lib/secoes.mjs';
import { GRUPOS, VISAO_GERAL, gruposComComponentes, doGrupo } from './src/lib/componentes.mjs';

// Sincroniza o tema do Starlight (data-theme) com o modo do Tangerine (data-tg-mode).
const sincronizarModo = `
const raiz = document.documentElement;
const aplicar = () => raiz.setAttribute('data-tg-mode', raiz.dataset.theme === 'dark' ? 'dark' : 'light');
aplicar();
new MutationObserver(aplicar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
`;

// Textos de um item do menu nos três idiomas: o rótulo é o pt-BR e `translations` leva en e es-419 (Starlight usa o código do locale).
const rotulos = (t) => ({ label: t.pt, translations: { en: t.en, 'es-419': t.es } });

// Menu lateral (HIST-43): um grupo por seção, cada um com a página de entrada em primeiro. A rota (src/route-data.ts) entrega só o grupo da página atual.
// Componentes vem do registro (src/lib/componentes.mjs): nenhum componente fica fora do menu por esquecimento.
function montarMenu() {
  const entrada = (slug) => ({ slug, ...rotulos(VISAO_GERAL) });
  const pagina = (slug) => ({ slug });
  return [
    { ...rotulos({ pt: 'Guias', en: 'Guides', es: 'Guías' }), items: [entrada('guias'), ...PAGINAS_DA_SECAO.guias.map(pagina)] },
    { ...rotulos({ pt: 'Fundamentos', en: 'Fundamentals', es: 'Fundamentos' }), items: [entrada('fundamentos'), ...PAGINAS_DA_SECAO.fundamentos.map(pagina)] },
    {
      ...rotulos({ pt: 'Componentes', en: 'Components', es: 'Componentes' }),
      items: [
        entrada('componentes'),
        ...gruposComComponentes().map((g) => ({ ...rotulos(GRUPOS[g]), collapsed: false, items: doGrupo(g).map((c) => ({ slug: `componentes/${c.slug}`, ...rotulos({ pt: c.pt.nome, en: c.en.nome, es: c.es.nome }) })) })),
      ],
    },
    { ...rotulos({ pt: 'Temas', en: 'Themes', es: 'Temas' }), items: [entrada('temas'), ...PAGINAS_DA_SECAO.temas.map(pagina)] },
  ];
}

// pt-BR na raiz, mais /en/ e /es/ com o mesmo caminho relativo (DA-06, HIST-15).
export default defineConfig({
  integrations: [
    starlight({
      title: 'Tangerine',
      defaultLocale: 'root',
      locales: { root: { label: 'Português', lang: 'pt-BR' }, en: { label: 'English', lang: 'en' }, es: { label: 'Español', lang: 'es-419' } },
      expressiveCode: { defaultProps: { wrap: true } },
      components: {
        Footer: './src/components/Footer.astro',
        Search: './src/components/Search.astro',
        Header: './src/components/Header.astro',
        PageTitle: './src/components/PageTitle.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      customCss: ['@auronforge/tangerine-tokens/tangerine.css', '@auronforge/tangerine-tokens/fonts.css', './src/styles/docs.css'],
      // O bundle do Tangerine em todas as páginas: qualquer exemplo ao vivo (<tg-...> no meio do texto) precisa do elemento definido.
      // Páginas que esqueciam o <script> mostravam o exemplo vazio (Text Input, Checkbox, Switch, Radio Group, Chip e Badge). Módulo repetido carrega uma vez.
      head: [
        { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', sizes: '16x16', href: '/favicon-16.svg' } },
        { tag: 'script', content: sincronizarModo },
        { tag: 'script', attrs: { type: 'module', src: '/exemplos/tangerine.js' } },
      ],
      routeMiddleware: './src/route-data.ts',
      sidebar: montarMenu(),
    }),
  ],
});
