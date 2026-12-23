import { LitElement, css, html } from 'lit';
import { customElement } from 'lit/decorators.js';

// Textos de demonstração, só desta story. Enquanto nenhum componente publicado tem texto interno,
// a story prova o caminho completo: seletor, `lang` do documento, texto do componente. Ela passa a usar
// o Button (ou outro componente com catálogo) quando houver texto interno.
const TEXTOS = {
  pt: { titulo: 'Mostrar senha', descricao: 'Texto interno no idioma do seletor.' },
  en: { titulo: 'Show password', descricao: 'Internal text in the selector language.' },
  es: { titulo: 'Mostrar contraseña', descricao: 'Texto interno en el idioma del selector.' },
} as const;

type Idioma = keyof typeof TEXTOS;

const idiomaDo = (lang: string): Idioma => {
  const primeiro = lang.toLowerCase().split('-')[0] ?? '';
  return primeiro === 'en' || primeiro === 'es' ? primeiro : 'pt';
};

@customElement('tg-demo-catalogo')
export class TgDemoCatalogo extends LitElement {
  static override styles = css`
    :host { display: block; padding: var(--tg-space-4, 1rem); font-family: var(--tg-font-family-text, system-ui); color: var(--tg-color-text-primary); background: var(--tg-color-surface); border: 1px solid currentcolor; border-radius: var(--tg-radius-md, 8px); }
    p { margin: 0; color: var(--tg-color-text-secondary); }
  `;

  override render() {
    const idioma = idiomaDo(this.ownerDocument.documentElement.lang);
    const texto = TEXTOS[idioma];
    return html`<strong>${texto.titulo}</strong><p>${texto.descricao}</p>`;
  }
}
