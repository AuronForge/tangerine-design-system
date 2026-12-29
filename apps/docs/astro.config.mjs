import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Sincroniza o tema do Starlight (data-theme) com o modo do Tangerine (data-tg-mode).
const sincronizarModo = `
const raiz = document.documentElement;
const aplicar = () => raiz.setAttribute('data-tg-mode', raiz.dataset.theme === 'dark' ? 'dark' : 'light');
aplicar();
new MutationObserver(aplicar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
`;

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
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      customCss: ['@auronforge/tangerine-tokens/tangerine.css', '@auronforge/tangerine-tokens/fonts.css', './src/styles/docs.css'],
      head: [{ tag: 'script', content: sincronizarModo }],
      sidebar: [{ label: 'Fundamentos', translations: { en: 'Fundamentals', 'es-419': 'Fundamentos' }, items: [{ slug: 'fundamentos/cores' }, { slug: 'fundamentos/tipografia' }, { slug: 'fundamentos/espacamento' }] }, { label: 'Componentes', translations: { en: 'Components', 'es-419': 'Componentes' }, items: [{ slug: 'componentes/button' }, { slug: 'componentes/heading' }, { slug: 'componentes/text' }, { slug: 'componentes/link' }, { slug: 'componentes/icon-button' }, { slug: 'componentes/icones' }, { slug: 'componentes/text-input' }, { slug: 'componentes/checkbox' }, { slug: 'componentes/switch' }, { slug: 'componentes/radio-group' }, { slug: 'componentes/chip' }, { slug: 'componentes/badge' }] }, { label: 'Guias', translations: { en: 'Guides', 'es-419': 'Guías' }, items: [{ slug: 'guias/instalacao' }, { slug: 'guias/instalacao-html' }, { slug: 'guias/instalacao-react' }, { slug: 'guias/instalacao-angular' }, { slug: 'guias/tema-a-mao' }] }, { slug: 'changelog' }, { slug: 'contribuicao' }, { slug: 'licencas' }],
    }),
  ],
});
