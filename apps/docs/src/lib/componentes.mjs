// Registro único das páginas de componente (HIST-43, P1). É a fonte do menu lateral de Componentes, dos cartões da página de entrada
// e dos destaques da home. Componente novo (Badge, Progress, Skeleton...) acrescenta UMA entrada aqui e a página `.mdx` nos três idiomas;
// `test/secoes.test.mjs` falha se faltar uma das duas coisas ou se o componente publicado não estiver aqui.
// Os textos curtos (nome e descrição do cartão) são da UX Writer; a prévia é só marcação decorativa do cartão.

export const IDIOMAS = ['pt', 'en', 'es'];

/** Ordem dos grupos na página de entrada e no menu. Um grupo sem componente não aparece. */
export const GRUPOS = {
  acoes: { pt: 'Ações', en: 'Actions', es: 'Acciones' },
  formulario: { pt: 'Formulário', en: 'Form', es: 'Formulario' },
  texto: { pt: 'Texto', en: 'Text', es: 'Texto' },
  icones: { pt: 'Ícones', en: 'Icons', es: 'Íconos' },
  exibicao: { pt: 'Exibição e feedback', en: 'Display and feedback', es: 'Visualización y retroalimentación' },
  layout: { pt: 'Layout', en: 'Layout', es: 'Layout' },
};

export const ESTADOS = {
  estavel: { pt: 'Estável', en: 'Stable', es: 'Estable' },
  experimental: { pt: 'Experimental', en: 'Experimental', es: 'Experimental' },
};

export const VISAO_GERAL = { pt: 'Visão geral', en: 'Overview', es: 'Resumen' };

/**
 * `slug`: nome da página em `componentes/`. `tags`: elementos publicados que a página cobre (o teste confere com o custom-elements.json).
 * `estado`: `estavel` ou `experimental` (nenhum é estável antes da 1.0). `destaque`: aparece na home (HIST-44).
 * `previa`: marcação do cartão com o componente real, em função do rótulo do idioma (decorativa: o cartão a esconde da leitura de tela).
 */
export const COMPONENTES = [
  {
    slug: 'button', tags: ['tg-button'], grupo: 'acoes', estado: 'experimental', destaque: true, abas: true,
    previa: (r) => `<tg-button color="primary" variant="filled" label="${r}"></tg-button>`,
    pt: { nome: 'Botão', descricao: 'Ação primária, secundária e terciária.', rotulo: 'Confirmar' },
    en: { nome: 'Button', descricao: 'Primary, secondary and tertiary action.', rotulo: 'Confirm' },
    es: { nome: 'Botón', descricao: 'Acción primaria, secundaria y terciaria.', rotulo: 'Confirmar' },
  },
  {
    slug: 'icon-button', tags: ['tg-icon-button'], grupo: 'acoes', estado: 'experimental', destaque: true, abas: true,
    previa: (r) => `<tg-icon-button icon="xmark" label="${r}"></tg-icon-button>`,
    pt: { nome: 'Botão de ícone', descricao: 'Ação só com ícone, com rótulo acessível.', rotulo: 'Fechar' },
    en: { nome: 'Icon Button', descricao: 'Icon-only action, with an accessible label.', rotulo: 'Close' },
    es: { nome: 'Botón de ícono', descricao: 'Acción solo con ícono, con etiqueta accesible.', rotulo: 'Cerrar' },
  },
  {
    slug: 'text-input', tags: ['tg-text-input'], grupo: 'formulario', estado: 'experimental', destaque: true, abas: true,
    previa: (r) => `<tg-text-input label="${r}"></tg-text-input>`,
    pt: { nome: 'Campo de texto', descricao: 'Rótulo, ajuda e erro visíveis.', rotulo: 'Nome' },
    en: { nome: 'Text Input', descricao: 'Visible label, hint and error.', rotulo: 'Name' },
    es: { nome: 'Campo de texto', descricao: 'Etiqueta, ayuda y error visibles.', rotulo: 'Nombre' },
  },
  {
    slug: 'password-input', tags: ['tg-password-input'], grupo: 'formulario', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-password-input label="${r}"></tg-password-input>`,
    pt: { nome: 'Campo de senha', descricao: 'Senha com botão para mostrar e ocultar.', rotulo: 'Senha' },
    en: { nome: 'Password Input', descricao: 'Password with a show and hide button.', rotulo: 'Password' },
    es: { nome: 'Campo de contraseña', descricao: 'Contraseña con botón para mostrar y ocultar.', rotulo: 'Contraseña' },
  },
  {
    slug: 'checkbox', tags: ['tg-checkbox'], grupo: 'formulario', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-checkbox label="${r}" checked></tg-checkbox>`,
    pt: { nome: 'Caixa de seleção', descricao: 'Marcar ou desmarcar, com rótulo, dica e erro.', rotulo: 'Aceito' },
    en: { nome: 'Checkbox', descricao: 'Check or uncheck, with label, hint and error.', rotulo: 'I agree' },
    es: { nome: 'Casilla de verificación', descricao: 'Marcar o desmarcar, con etiqueta, ayuda y error.', rotulo: 'Acepto' },
  },
  {
    slug: 'checkbox-group', tags: ['tg-checkbox-group'], grupo: 'formulario', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-checkbox-group label="${r}"><tg-checkbox value="a" label="A" checked></tg-checkbox><tg-checkbox value="b" label="B"></tg-checkbox></tg-checkbox-group>`,
    pt: { nome: 'Grupo de caixas de seleção', descricao: 'Várias opções marcáveis, com legenda, dica e erro.', rotulo: 'Interesses' },
    en: { nome: 'Checkbox Group', descricao: 'Several checkable options, with legend, hint and error.', rotulo: 'Interests' },
    es: { nome: 'Grupo de casillas', descricao: 'Varias opciones marcables, con etiqueta, ayuda y error.', rotulo: 'Intereses' },
  },
  {
    slug: 'switch', tags: ['tg-switch'], grupo: 'formulario', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-switch label="${r}" checked></tg-switch>`,
    pt: { nome: 'Interruptor', descricao: 'Liga e desliga, com rótulo e dica.', rotulo: 'Avisos' },
    en: { nome: 'Switch', descricao: 'On and off, with label and hint.', rotulo: 'Alerts' },
    es: { nome: 'Interruptor', descricao: 'Activa y desactiva, con etiqueta y ayuda.', rotulo: 'Avisos' },
  },
  {
    slug: 'radio-group', tags: ['tg-radio-group', 'tg-radio'], grupo: 'formulario', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-radio-group label="${r}" value="a"><tg-radio value="a">A</tg-radio><tg-radio value="b">B</tg-radio></tg-radio-group>`,
    pt: { nome: 'Grupo de opções', descricao: 'Escolha única entre opções, com rótulo.', rotulo: 'Plano' },
    en: { nome: 'Radio Group', descricao: 'Single choice among options, with a label.', rotulo: 'Plan' },
    es: { nome: 'Grupo de opciones', descricao: 'Elección única entre opciones, con etiqueta.', rotulo: 'Plan' },
  },
  {
    slug: 'heading', tags: ['tg-heading'], grupo: 'texto', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-heading level="3" size="lg">${r}</tg-heading>`,
    pt: { nome: 'Título', descricao: 'Nível semântico e tamanho visual separados.', rotulo: 'Título' },
    en: { nome: 'Heading', descricao: 'Semantic level and visual size kept apart.', rotulo: 'Heading' },
    es: { nome: 'Título', descricao: 'Nivel semántico y tamaño visual por separado.', rotulo: 'Título' },
  },
  {
    slug: 'text', tags: ['tg-text'], grupo: 'texto', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-text>${r}</tg-text>`,
    pt: { nome: 'Texto', descricao: 'Escala tipográfica do tema.', rotulo: 'Texto do tema' },
    en: { nome: 'Text', descricao: 'The theme type scale.', rotulo: 'Theme text' },
    es: { nome: 'Texto', descricao: 'Escala tipográfica del tema.', rotulo: 'Texto del tema' },
  },
  {
    slug: 'link', tags: ['tg-link'], grupo: 'texto', estado: 'experimental', destaque: true, abas: true,
    previa: (r) => `<tg-link href="#">${r}</tg-link>`,
    pt: { nome: 'Link', descricao: 'Texto com destino, com estados de foco e de passagem do mouse.', rotulo: 'Leia a documentação' },
    en: { nome: 'Link', descricao: 'Text with a destination, with hover and focus.', rotulo: 'Read the docs' },
    es: { nome: 'Enlace', descricao: 'Texto con destino, con hover y foco.', rotulo: 'Lee la documentación' },
  },
  {
    slug: 'icones', tags: ['tg-icon'], grupo: 'icones', estado: 'experimental', destaque: false,
    previa: () => '<tg-icon name="check" size="lg"></tg-icon>',
    pt: { nome: 'Ícone', descricao: 'Conjunto Font Awesome com nomes canônicos.', rotulo: '' },
    en: { nome: 'Icon', descricao: 'Font Awesome set with canonical names.', rotulo: '' },
    es: { nome: 'Ícono', descricao: 'Conjunto Font Awesome con nombres canónicos.', rotulo: '' },
  },
  {
    slug: 'chip', tags: ['tg-chip'], grupo: 'exibicao', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-chip label="${r}"></tg-chip>`,
    pt: { nome: 'Chip', descricao: 'Etiqueta de filtro, seleção ou remoção.', rotulo: 'Filtro' },
    en: { nome: 'Chip', descricao: 'Filter, selection or removal tag.', rotulo: 'Filter' },
    es: { nome: 'Chip', descricao: 'Etiqueta para filtrar, seleccionar o quitar.', rotulo: 'Filtro' },
  },
  {
    slug: 'badge', tags: ['tg-badge'], grupo: 'exibicao', estado: 'experimental', destaque: false, abas: true,
    previa: (r) => `<tg-badge color="primary" label="${r}"></tg-badge>`,
    pt: { nome: 'Badge', descricao: 'Indicador curto de contagem, estado ou novidade.', rotulo: 'Novo' },
    en: { nome: 'Badge', descricao: 'Short indicator of a count, status or news.', rotulo: 'New' },
    es: { nome: 'Badge', descricao: 'Indicador corto de cantidad, estado o novedad.', rotulo: 'Nuevo' },
  },
  {
    slug: 'progress', tags: ['tg-progress'], grupo: 'exibicao', estado: 'experimental', destaque: false,
    previa: (r) => `<tg-progress label="${r}" value="65" size="lg"></tg-progress>`,
    pt: { nome: 'Progresso circular', descricao: 'Operação em andamento, com ou sem valor.', rotulo: 'Enviando' },
    en: { nome: 'Circular Progress', descricao: 'Operation under way, with or without a value.', rotulo: 'Uploading' },
    es: { nome: 'Progreso circular', descricao: 'Operación en curso, con o sin valor.', rotulo: 'Enviando' },
  },
  {
    slug: 'skeleton', tags: ['tg-skeleton'], grupo: 'exibicao', estado: 'experimental', destaque: false,
    previa: () => '<tg-skeleton lines="2" style="width: 8rem"></tg-skeleton>',
    pt: { nome: 'Skeleton', descricao: 'Espaço reservado para conteúdo que está carregando.', rotulo: '' },
    en: { nome: 'Skeleton', descricao: 'Placeholder for content that is still loading.', rotulo: '' },
    es: { nome: 'Skeleton', descricao: 'Espacio reservado para contenido que se está cargando.', rotulo: '' },
  },
  {
    slug: 'box', tags: ['tg-box'], grupo: 'layout', estado: 'experimental', destaque: false, abas: true,
    previa: () => '<tg-box padding="md" surface="subtle">Tangerine</tg-box>',
    pt: { nome: 'Box', descricao: 'Caixa com espaçamento interno e fundo do tema.', rotulo: '' },
    en: { nome: 'Box', descricao: 'Container with padding and a theme background.', rotulo: '' },
    es: { nome: 'Box', descricao: 'Caja con espaciado interior y fondo del tema.', rotulo: '' },
  },
  {
    slug: 'stack', tags: ['tg-stack'], grupo: 'layout', estado: 'experimental', destaque: false, abas: true,
    previa: () => '<tg-stack direction="row" gap="sm"><tg-box padding="sm" surface="subtle">A</tg-box><tg-box padding="sm" surface="subtle">B</tg-box><tg-box padding="sm" surface="subtle">C</tg-box></tg-stack>',
    pt: { nome: 'Stack', descricao: 'Itens em coluna ou linha, com espaço igual entre eles.', rotulo: '' },
    en: { nome: 'Stack', descricao: 'Items in a column or a row, evenly spaced.', rotulo: '' },
    es: { nome: 'Stack', descricao: 'Elementos en columna o en fila, con el mismo espacio entre ellos.', rotulo: '' },
  },
  {
    slug: 'surface', tags: ['tg-surface'], grupo: 'layout', estado: 'experimental', destaque: false, abas: true,
    previa: () => '<tg-surface surface="raised" elevation="low" padding="sm">Tangerine</tg-surface>',
    pt: { nome: 'Surface', descricao: 'Cartão visual com borda, raio e sombra do tema.', rotulo: '' },
    en: { nome: 'Surface', descricao: 'Visual card with a border, radius and theme shadow.', rotulo: '' },
    es: { nome: 'Surface', descricao: 'Tarjeta visual con borde, radio y sombra del tema.', rotulo: '' },
  },
  {
    slug: 'grid', tags: ['tg-grid', 'tg-grid-item'], grupo: 'layout', estado: 'experimental', destaque: false, abas: true,
    previa: () => '<tg-grid columns="3" gap="sm" style="width:100%"><tg-grid-item span="2"><tg-box padding="sm" surface="subtle">A</tg-box></tg-grid-item><tg-box padding="sm" surface="subtle">B</tg-box><tg-box padding="sm" surface="subtle">C</tg-box></tg-grid>',
    pt: { nome: 'Grid', descricao: 'Grade de 1 a 12 colunas iguais.', rotulo: '' },
    en: { nome: 'Grid', descricao: 'A grid of 1 to 12 equal columns.', rotulo: '' },
    es: { nome: 'Grid', descricao: 'Cuadrícula de 1 a 12 columnas iguales.', rotulo: '' },
  },
  {
    slug: 'container', tags: ['tg-container'], grupo: 'layout', estado: 'experimental', destaque: false, abas: true,
    previa: () => '<tg-container size="sm" style="--tg-container-max-width:12rem"><tg-box padding="sm" surface="subtle">Tangerine</tg-box></tg-container>',
    pt: { nome: 'Container', descricao: 'Limita a largura do conteúdo e o centraliza.', rotulo: '' },
    en: { nome: 'Container', descricao: 'Limits the width of the content and centers it.', rotulo: '' },
    es: { nome: 'Container', descricao: 'Limita el ancho del contenido y lo centra.', rotulo: '' },
  },
];

/** Componentes de um grupo, na ordem do registro. */
export const doGrupo = (grupo) => COMPONENTES.filter((c) => c.grupo === grupo);

/** Grupos que têm ao menos um componente, na ordem de `GRUPOS`. */
export const gruposComComponentes = () => Object.keys(GRUPOS).filter((g) => doGrupo(g).length > 0);
