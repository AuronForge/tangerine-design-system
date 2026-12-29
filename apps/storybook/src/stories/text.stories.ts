import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/text.js';

// Story do Text usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['text-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-text',
  title: 'Components/Text',
  component: 'tg-text',
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    weight: { control: 'inline-radio', options: ['regular', 'medium', 'semibold', 'bold'] },
    font: { control: 'inline-radio', options: ['text', 'mono'] },
    tone: { control: 'inline-radio', options: ['primary', 'secondary'] },
    as: { control: 'inline-radio', options: ['p', 'span'] },
    text: { control: 'text' },
  },
  args: { size: 'md', weight: 'regular', font: 'text', tone: 'primary', as: 'p', text: 'Tangerine' },
  render: (args) => html`<tg-text size=${args['size']} weight=${args['weight']} font=${args['font']} tone=${args['tone']} as=${args['as']}>${args['text']}</tg-text>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
