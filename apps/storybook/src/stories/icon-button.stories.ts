import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/icon-button.js';

// Story do Icon Button usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['icon-button-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-icon-button',
  title: 'Components/Icon Button',
  component: 'tg-icon-button',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    icon: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Fechar', icon: 'xmark', size: 'md', disabled: false },
  render: (args) => html`<tg-icon-button label=${args['label']} icon=${args['icon']} size=${args['size']} ?disabled=${args['disabled']}></tg-icon-button>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
