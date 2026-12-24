import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import '../demo-catalogo.js';

const meta: Meta = {
  title: 'Foundations/Language selector',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Demo of the language selector: switch Language in the toolbar and the texts below follow it.' } } },
};

export default meta;

export const InternalTexts: StoryObj = {
  name: 'Internal texts by language',
  // Ao trocar o idioma o Storybook re-renderiza o mesmo template e o Lit reaproveita o elemento.
  // `keyed` recria o elemento a cada idioma, para ele ler o `lang` novo.
  render: (_args, contexto) => html`${keyed(contexto.globals["locale"], html`<tg-demo-catalogo></tg-demo-catalogo>`)}`,
};
