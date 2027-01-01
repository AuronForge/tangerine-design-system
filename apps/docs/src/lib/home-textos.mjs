// Textos da home (HIST-44): título, frase e argumentos são da UX Writer (conteudo/e13-documentacao/textos-cabecalho-rodape-abas.md).
// Os títulos das seções "Componentes em destaque" e "Guias" seguem o esboço aprovado e esperam a revisão da UX Writer.
export const HOME = {
  pt: {
    chamada: { rotulo: 'Exemplo ao vivo', nome: 'Nome', avisos: 'Avisos', salvar: 'Salvar' },
    titulo: 'Design system para produtos web',
    frase: 'O Tangerine é um design system aberto de componentes web. Ele funciona em qualquer projeto, com ou sem framework, e tem tokens e temas nos três idiomas.',
    comecar: 'Começar',
    verComponentes: 'Ver componentes',
    argumentos: [
      { titulo: 'Funciona em qualquer projeto', texto: 'Componentes web nativos, com adaptadores para React e Angular, ou direto no HTML pelo CDN, sem etapa de build.' },
      { titulo: 'Temas e tokens', texto: 'Cores, tipografia e espaçamento em variáveis CSS, com modo claro e escuro e um modelo para o tema do seu produto.' },
      { titulo: 'Pensado para acessibilidade', texto: 'Foco visível, nome acessível e estados comunicados por texto, e não só pela cor.' },
    ],
    destaques: 'Componentes em destaque',
    guias: 'Guias',
    argumentosRotulo: 'Por que o Tangerine',
  },
  en: {
    chamada: { rotulo: 'Live example', nome: 'Name', avisos: 'Notifications', salvar: 'Save' },
    titulo: 'Design system for web products',
    frase: 'Tangerine is an open design system of web components. It works in any project, with or without a framework, and comes with tokens and themes in three languages.',
    comecar: 'Get started',
    verComponentes: 'See components',
    argumentos: [
      { titulo: 'Works in any project', texto: 'Native web components, with adapters for React and Angular, or directly in HTML from the CDN, with no build step.' },
      { titulo: 'Themes and tokens', texto: 'Colors, typography, and spacing in CSS variables, with light and dark modes and a template for your product’s theme.' },
      { titulo: 'Built for accessibility', texto: 'Visible focus, accessible names, and states shown by text, not by color alone.' },
    ],
    destaques: 'Featured components',
    guias: 'Guides',
    argumentosRotulo: 'Why Tangerine',
  },
  es: {
    chamada: { rotulo: 'Ejemplo en vivo', nome: 'Nombre', avisos: 'Avisos', salvar: 'Guardar' },
    titulo: 'Sistema de diseño para productos web',
    frase: 'Tangerine es un sistema de diseño abierto de componentes web. Funciona en cualquier proyecto, con o sin framework, y tiene tokens y temas en tres idiomas.',
    comecar: 'Empezar',
    verComponentes: 'Ver componentes',
    argumentos: [
      { titulo: 'Funciona en cualquier proyecto', texto: 'Componentes web nativos, con adaptadores para React y Angular, o directamente en HTML desde el CDN, sin paso de compilación.' },
      { titulo: 'Temas y tokens', texto: 'Colores, tipografía y espaciado en variables CSS, con modo claro y oscuro y una plantilla para el tema de tu producto.' },
      { titulo: 'Pensado para la accesibilidad', texto: 'Foco visible, nombre accesible y estados comunicados con texto, no solo con el color.' },
    ],
    destaques: 'Componentes destacados',
    guias: 'Guías',
    argumentosRotulo: 'Por qué Tangerine',
  },
};

/** Guias do bloco da home: título e descrição vêm de cada página (getCollection). */
export const GUIAS_DA_HOME = ['guias/instalacao', 'guias/tema-a-mao', 'contribuicao'];
