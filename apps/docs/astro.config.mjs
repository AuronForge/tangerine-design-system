import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Sincroniza o tema do Starlight (data-theme) com o modo do Tangerine (data-tg-mode).
const sincronizarModo = `
const raiz = document.documentElement;
const aplicar = () => raiz.setAttribute('data-tg-mode', raiz.dataset.theme === 'dark' ? 'dark' : 'light');
aplicar();
new MutationObserver(aplicar).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
`;

// Só pt-BR na raiz até a HIST-15, que acrescenta /en/ e /es/ (decisão X2).
export default defineConfig({
  integrations: [
    starlight({
      title: 'Tangerine',
      defaultLocale: 'root',
      locales: { root: { label: 'Português', lang: 'pt-BR' } },
      expressiveCode: { defaultProps: { wrap: true } },
      components: { Footer: './src/components/Footer.astro' },
      customCss: ['@auronforge/tangerine-tokens/tangerine.css', './src/styles/docs.css'],
      head: [{ tag: 'script', content: sincronizarModo }],
      sidebar: [{ label: 'Fundamentos', items: [{ slug: 'fundamentos/cores' }, { slug: 'fundamentos/tipografia' }, { slug: 'fundamentos/espacamento' }] }, { label: 'Componentes', items: [{ slug: 'componentes/button' }] }, { label: 'Guias', items: [{ slug: 'guias/tema-a-mao' }] }, { slug: 'changelog' }, { slug: 'contribuicao' }, { slug: 'licencas' }],
    }),
  ],
});
