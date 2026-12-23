import type { Preview } from '@storybook/web-components-vite';
import '@auronforge/tangerine-tokens/tangerine.css';
import { GLOBAIS, LANG_POR_LOCALE, NOMES_DE_IDIOMA, NOMES_DE_MODO, NOMES_DE_TEMA, type Locale, type Modo, type Tema } from '@auronforge/tangerine-contrato-playground';

// Tema B: folha de exemplo de produto (HIST-10), lida em main.ts e injetada no build; só material de playground.
declare const __TEMA_B_CSS__: string;
const temaB = __TEMA_B_CSS__;

const ID_TEMA_B = 'tg-storybook-tema-b';

/** Aplica idioma, modo e tema ao documento do preview. Chamado antes de cada renderização de story. */
function aplicar(locale: Locale, modo: Modo, tema: Tema): void {
  const raiz = document.documentElement;
  raiz.setAttribute('lang', LANG_POR_LOCALE[locale]);
  raiz.setAttribute('data-tg-mode', modo);
  const atual = document.getElementById(ID_TEMA_B);
  if (tema === 'b' && !atual) {
    const folha = document.createElement('style');
    folha.id = ID_TEMA_B;
    folha.textContent = temaB;
    document.head.append(folha);
  } else if (tema !== 'b') {
    atual?.remove();
  }
}

const preview: Preview = {
  initialGlobals: { theme: GLOBAIS.theme.padrao, mode: GLOBAIS.mode.padrao, locale: GLOBAIS.locale.padrao },
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: { title: 'Theme', icon: 'paintbrush', dynamicTitle: true, items: GLOBAIS.theme.valores.map((valor) => ({ value: valor, title: NOMES_DE_TEMA[valor] })) },
    },
    mode: {
      description: 'Color mode',
      toolbar: { title: 'Mode', icon: 'circlehollow', dynamicTitle: true, items: GLOBAIS.mode.valores.map((valor) => ({ value: valor, title: NOMES_DE_MODO[valor] })) },
    },
    locale: {
      description: 'Language of the component texts',
      toolbar: { title: 'Language', icon: 'globe', dynamicTitle: true, items: GLOBAIS.locale.valores.map((valor) => ({ value: valor, title: NOMES_DE_IDIOMA[valor] })) },
    },
  },
  decorators: [
    (story, contexto) => {
      const { locale, mode, theme } = contexto.globals as { locale: Locale; mode: Modo; theme: Tema };
      aplicar(locale, mode, theme);
      return story();
    },
  ],
  parameters: { layout: 'centered', backgrounds: { disabled: true } },
};

export default preview;
