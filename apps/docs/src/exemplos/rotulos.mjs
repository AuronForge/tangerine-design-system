// Textos dos exemplos reais por idioma (HIST-45): os arquivos de `src/exemplos/<componente>/` são escritos em português
// e a página troca cada trecho pelo do idioma dela, no exemplo e nos blocos de código. Ordem: o trecho mais longo primeiro.
export const TROCAS = {
  text: { en: [], es: [] },
  box: { en: [], es: [] },
  stack: { en: [], es: [] },
  surface: { en: [], es: [] },
  grid: { en: [], es: [] },
  container: { en: [], es: [] },
  button: { en: [['Salvar', 'Save']], es: [['Salvar', 'Guardar']] },
  'icon-button': { en: [['Fechar', 'Close']], es: [['Fechar', 'Cerrar']] },
  'text-input': {
    en: [['Como está no documento', 'As it appears on the document'], ['Nome', 'Name']],
    es: [['Como está no documento', 'Como figura en el documento'], ['Nome', 'Nombre']],
  },
  'password-input': {
    en: [['Mínimo de 8 caracteres', 'At least 8 characters'], ['Senha', 'Password']],
    es: [['Senha', 'Contraseña']],
  },
  checkbox: {
    en: [['Receber novidades', 'Get news'], ['No máximo uma por semana', 'At most one a week']],
    es: [['Receber novidades', 'Recibir novedades'], ['No máximo uma por semana', 'Como máximo una por semana']],
  },
  switch: { en: [['Avisos', 'Alerts']], es: [] },
  'checkbox-group': {
    en: [['Interesses', 'Interests'], ['Esporte', 'Sports'], ['Música', 'Music'], ['Cinema', 'Movies']],
    es: [['Interesses', 'Intereses'], ['Esporte', 'Deporte'], ['Cinema', 'Cine']],
  },
  'radio-group': {
    en: [['Plano', 'Plan'], ['Básico', 'Basic'], ['Empresa', 'Business']],
    es: [['Plano', 'Plan']],
  },
  heading: { en: [['Título da seção', 'Section title']], es: [['Título da seção', 'Título de la sección']] },
  link: { en: [['"/licencas"', '"/en/licencas"'], ['Licenças', 'Licenses']], es: [['"/licencas"', '"/es/licencas"'], ['Licenças', 'Licencias']] },
  chip: { en: [['Filtro', 'Filter']], es: [] },
  badge: { en: [['3 mensagens não lidas', '3 unread messages']], es: [['3 mensagens não lidas', '3 mensajes sin leer']] },
};
