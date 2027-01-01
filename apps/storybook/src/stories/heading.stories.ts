import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/heading.js';

// Story do Heading usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['heading-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-heading',
  title: 'Components/Heading',
  component: 'tg-heading',
  tags: ['autodocs'],
  argTypes: {
    level: { control: 'inline-radio', options: ['1', '2', '3', '4', '5', '6'] },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'xl', '2xl', '3xl'] },
    text: { control: 'text' },
  },
  args: { level: '2', size: 'lg', text: 'Título da seção' },
  render: (args) => html`<tg-heading level=${args['level']} size=${args['size']}>${args['text']}</tg-heading>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
