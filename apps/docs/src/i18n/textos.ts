// Textos fixos dos componentes da documentação, nos três idiomas (HIST-15). Os textos das páginas ficam nos .mdx.
export type Idioma = 'pt' | 'en' | 'es';

/** Idioma da página pelo caminho: `/en/...` e `/es/...`; qualquer outro é a raiz pt-BR. */
export function idiomaDaPagina(url: URL): Idioma {
  const primeiro = url.pathname.split('/').filter(Boolean)[0];
  return primeiro === 'en' || primeiro === 'es' ? primeiro : 'pt';
}

export const textos = {
  pt: {
    abas: { nav: 'Abas do componente', visao: 'Visão geral', exemplos: 'Exemplos', api: 'API', acessibilidade: 'Acessibilidade' },
    cabecalho: {
      marca: 'Tangerine, início', menu: { guias: 'Guias', fundamentos: 'Fundamentos', componentes: 'Componentes', temas: 'Temas' },
      ferramentas: 'Ferramentas do site', menuSecoes: 'Seções do site', versao: (v: string) => `Versão ${v.replace(/^v/, '')}`,
      versoes: { escolher: (v: string) => `Versão ${v.replace(/^v/, '')}, escolher versão`, lista: 'Versões da documentação', atual: 'atual', proxima: 'validação', proximaAviso: 'Versão de validação, pode mudar até ser publicada.', congelada: 'congelada', semPagina: (v: string) => `Esta página não existe na versão ${v.replace(/^v/, '')}. Você está na página de entrada da seção.` },
      modoEscuro: 'Mudar para o tema escuro', modoClaro: 'Mudar para o tema claro', github: 'Tangerine no GitHub',
      rodape: 'Rodapé', changelog: 'Changelog', contribuicao: 'Contribuição', licencas: 'Licenças', playground: 'Playground',
      rotas: { guias: '/guias/', fundamentos: '/fundamentos/', componentes: '/componentes/', temas: '/temas/', changelog: '/changelog/', contribuicao: '/contribuicao/', licencas: '/licencas/' },
    },
    semReleases: 'Ainda não há releases publicadas.', licenca: 'Licença', avisos: 'Avisos de componentes de terceiros', rodapeLicencas: 'Licenças', rotaLicencas: '/licencas/',
    variavel: 'Variável', claro: 'Claro', escuro: 'Escuro', amostra: 'Amostra', token: 'Token', valor: 'Valor', medida: 'Medida',
    padraoClaro: 'Padrão (claro)',
    listaDeVariaveis: 'Variáveis que podem ser sobrescritas no tema, com o valor padrão do modo claro',
    tabelaDeEspacamento: 'Tabela da escala de espaçamento',
    tabelaDeTipografia: { family: 'Tabela de famílias de fonte', size: 'Tabela de tamanhos de fonte', weight: 'Tabela de pesos de fonte' },
    exemploFamilia: 'Interfaces claras, código preciso.', exemploTexto: 'Interfaces claras com o Tangerine.',
    temaB: (modo: string) => `Tema B, modo ${modo}`, textoDoTemaB: 'Texto do tema B com', umLink: 'um link', ancoraDoTemaB: 'exemplo-o-tema-b', salvar: 'Salvar', cancelar: 'Cancelar',
    exemplosDoButton: { variantes: 'Tipos do botão', cores: 'Cores do botão', matriz: 'Cores e tipos do botão', tamanhos: 'Tamanhos do botão', fazer: 'Fazer', evitar: 'Evitar', rotuloBom: 'Salvar alteração', rotuloRuim: 'Clique aqui' },
    legendas: {
      divisor: 'divisor: não use para texto', marca: 'texto sobre esta cor:', superficie: 'texto principal sobre esta cor:',
      sobreAcao: 'sobre a ação primária:', sobreAcaoSecundaria: 'sobre a ação secundária:', sobreAcaoTerciaria: 'sobre a ação terciária:', secundarioHover: 'texto sobre esta cor:', secundarioPressionado: 'texto sobre esta cor:',
      desabilitado: 'texto desabilitado sobre esta cor:', acaoPrimaria: 'texto sobre esta cor:', sobreSuperficie: 'sobre a superfície:',
    },
    icones: {
      rotulo: 'Buscar ícones', dica: 'Digite um nome em inglês, como "<span lang="en">user</span>" ou "<span lang="en">arrow</span>".', contagem: '{n} ícones encontrados', contagemUm: '1 ícone encontrado',
      nenhum: 'Nenhum ícone encontrado para "{termo}". Tente outro nome.', mostrarMais: 'Mostrar mais', estilos: { solid: 'Sólido', regular: 'Regular', brands: 'Marcas' },
    },
    separadorDecimal: ',',
  },
  en: {
    abas: { nav: 'Component tabs', visao: 'Overview', exemplos: 'Examples', api: 'API', acessibilidade: 'Accessibility' },
    cabecalho: {
      marca: 'Tangerine, home', menu: { guias: 'Guides', fundamentos: 'Fundamentals', componentes: 'Components', temas: 'Themes' },
      ferramentas: 'Site tools', menuSecoes: 'Site sections', versao: (v: string) => `Version ${v.replace(/^v/, '')}`,
      versoes: { escolher: (v: string) => `Version ${v.replace(/^v/, '')}, choose version`, lista: 'Documentation versions', atual: 'current', proxima: 'preview', proximaAviso: 'Preview version, it may change until it is published.', congelada: 'frozen', semPagina: (v: string) => `This page does not exist in version ${v.replace(/^v/, '')}. You are on the section entry page.` },
      modoEscuro: 'Switch to dark theme', modoClaro: 'Switch to light theme', github: 'Tangerine on GitHub',
      rodape: 'Footer', changelog: 'Changelog', contribuicao: 'Contributing', licencas: 'Licenses', playground: 'Playground',
      rotas: { guias: '/en/guias/', fundamentos: '/en/fundamentos/', componentes: '/en/componentes/', temas: '/en/temas/', changelog: '/en/changelog/', contribuicao: '/en/contribuicao/', licencas: '/en/licencas/' },
    },
    semReleases: 'There are no published releases yet.', licenca: 'License', avisos: 'Notices for third-party components', rodapeLicencas: 'Licenses', rotaLicencas: '/en/licencas/',
    variavel: 'Variable', claro: 'Light', escuro: 'Dark', amostra: 'Sample', token: 'Token', valor: 'Value', medida: 'Size',
    padraoClaro: 'Default (light)',
    listaDeVariaveis: 'Variables that can be overridden in the theme, with the default value of light mode',
    tabelaDeEspacamento: 'Spacing scale table',
    tabelaDeTipografia: { family: 'Font family table', size: 'Font size table', weight: 'Font weight table' },
    exemploFamilia: 'Clear interfaces, precise code.', exemploTexto: 'Clear interfaces with Tangerine.',
    temaB: (modo: string) => `Theme B, ${modo} mode`, textoDoTemaB: 'Theme B text with', umLink: 'a link', ancoraDoTemaB: 'example-theme-b', salvar: 'Save', cancelar: 'Cancel',
    exemplosDoButton: { variantes: 'Button variants', cores: 'Button colors', matriz: 'Button colors and variants', tamanhos: 'Button sizes', fazer: 'Do', evitar: "Don't", rotuloBom: 'Save changes', rotuloRuim: 'Click here' },
    legendas: {
      divisor: 'divider: do not use for text', marca: 'text on this color:', superficie: 'primary text on this color:',
      sobreAcao: 'on the primary action:', sobreAcaoSecundaria: 'on the secondary action:', sobreAcaoTerciaria: 'on the tertiary action:', secundarioHover: 'text on this color:', secundarioPressionado: 'text on this color:',
      desabilitado: 'disabled text on this color:', acaoPrimaria: 'text on this color:', sobreSuperficie: 'on the surface:',
    },
    icones: {
      rotulo: 'Search icons', dica: 'Type an English name, such as "user" or "arrow".', contagem: '{n} icons found', contagemUm: '1 icon found',
      nenhum: 'No icons found for "{termo}". Try another name.', mostrarMais: 'Show more', estilos: { solid: 'Solid', regular: 'Regular', brands: 'Brands' },
    },
    separadorDecimal: '.',
  },
  es: {
    abas: { nav: 'Pestañas del componente', visao: 'Descripción general', exemplos: 'Ejemplos', api: 'API', acessibilidade: 'Accesibilidad' },
    cabecalho: {
      marca: 'Tangerine, inicio', menu: { guias: 'Guías', fundamentos: 'Fundamentos', componentes: 'Componentes', temas: 'Temas' },
      ferramentas: 'Herramientas del sitio', menuSecoes: 'Secciones del sitio', versao: (v: string) => `Versión ${v.replace(/^v/, '')}`,
      versoes: { escolher: (v: string) => `Versión ${v.replace(/^v/, '')}, elegir versión`, lista: 'Versiones de la documentación', atual: 'actual', proxima: 'validación', proximaAviso: 'Versión de validación, puede cambiar hasta que se publique.', congelada: 'congelada', semPagina: (v: string) => `Esta página no existe en la versión ${v.replace(/^v/, '')}. Estás en la página de entrada de la sección.` },
      modoEscuro: 'Cambiar al tema oscuro', modoClaro: 'Cambiar al tema claro', github: 'Tangerine en GitHub',
      rodape: 'Pie de página', changelog: 'Changelog', contribuicao: 'Contribución', licencas: 'Licencias', playground: 'Playground',
      rotas: { guias: '/es/guias/', fundamentos: '/es/fundamentos/', componentes: '/es/componentes/', temas: '/es/temas/', changelog: '/es/changelog/', contribuicao: '/es/contribuicao/', licencas: '/es/licencas/' },
    },
    semReleases: 'Aún no hay versiones publicadas.', licenca: 'Licencia', avisos: 'Avisos de componentes de terceros', rodapeLicencas: 'Licencias', rotaLicencas: '/es/licencas/',
    variavel: 'Variable', claro: 'Claro', escuro: 'Oscuro', amostra: 'Muestra', token: 'Token', valor: 'Valor', medida: 'Medida',
    padraoClaro: 'Predeterminado (claro)',
    listaDeVariaveis: 'Variables que se pueden sobrescribir en el tema, con el valor predeterminado del modo claro',
    tabelaDeEspacamento: 'Tabla de la escala de espaciado',
    tabelaDeTipografia: { family: 'Tabla de familias de fuente', size: 'Tabla de tamaños de fuente', weight: 'Tabla de pesos de fuente' },
    exemploFamilia: 'Interfaces claras, código preciso.', exemploTexto: 'Interfaces claras con Tangerine.',
    temaB: (modo: string) => `Tema B, modo ${modo}`, textoDoTemaB: 'Texto del tema B con', umLink: 'un enlace', ancoraDoTemaB: 'ejemplo-el-tema-b', salvar: 'Guardar', cancelar: 'Cancelar',
    exemplosDoButton: { variantes: 'Tipos del botón', cores: 'Colores del botón', matriz: 'Colores y tipos del botón', tamanhos: 'Tamaños del botón', fazer: 'Hacer', evitar: 'Evitar', rotuloBom: 'Guardar cambios', rotuloRuim: 'Haz clic aquí' },
    legendas: {
      divisor: 'divisor: no lo uses para texto', marca: 'texto sobre este color:', superficie: 'texto principal sobre este color:',
      sobreAcao: 'sobre la acción primaria:', sobreAcaoSecundaria: 'sobre la acción secundaria:', sobreAcaoTerciaria: 'sobre la acción terciaria:', secundarioHover: 'texto sobre este color:', secundarioPressionado: 'texto sobre este color:',
      desabilitado: 'texto deshabilitado sobre este color:', acaoPrimaria: 'texto sobre este color:', sobreSuperficie: 'sobre la superficie:',
    },
    icones: {
      rotulo: 'Buscar íconos', dica: 'Escribe un nombre en inglés, como "<span lang="en">user</span>" o "<span lang="en">arrow</span>".', contagem: '{n} íconos encontrados', contagemUm: '1 ícono encontrado',
      nenhum: 'No se encontraron íconos para "{termo}". Prueba con otro nombre.', mostrarMais: 'Mostrar más', estilos: { solid: 'Sólido', regular: 'Regular', brands: 'Marcas' },
    },
    separadorDecimal: '.',
  },
} as const;
