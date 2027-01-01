import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/switch.js';

// Story do Switch usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['switch-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-switch',
  title: 'Components/Switch',
  component: 'tg-switch',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Avisos', checked: true, disabled: false },
  render: (args) => html`<tg-switch label=${args['label']} ?checked=${args['checked']} ?disabled=${args['disabled']}></tg-switch>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
