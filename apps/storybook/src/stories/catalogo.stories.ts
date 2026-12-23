import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../demo-catalogo.js';

const meta: Meta = {
  title: 'Foundations/Language selector',
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Demo of the language selector: switch Language in the toolbar and the texts below follow it.' } } },
};

export default meta;

export const InternalTexts: StoryObj = {
  name: 'Internal texts by language',
  render: () => html`<tg-demo-catalogo></tg-demo-catalogo>`,
};
