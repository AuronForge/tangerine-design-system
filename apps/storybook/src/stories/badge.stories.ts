import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import '@auronforge/tangerine-components/badge.js';

// Story do Badge usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['badge-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-badge',
  title: 'Components/Badge',
  component: 'tg-badge',
  tags: ['autodocs'],
  argTypes: {
    color: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    label: { control: 'text' },
    count: { control: 'number' },
  },
  args: { color: 'primary', size: 'md', label: '', count: 3 },
  render: (args) => html`<tg-badge color=${args['color']} size=${args['size']} label=${args['label'] || nothing} count=${args['count'] || nothing} accessible-label=${args['count'] ? `${args['count']} mensagens não lidas` : nothing}></tg-badge>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
