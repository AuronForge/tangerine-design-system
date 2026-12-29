import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/box.js';

// Story do Box usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['box-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-box',
  title: 'Components/Box',
  component: 'tg-box',
  tags: ['autodocs'],
  argTypes: {
    padding: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    surface: { control: 'inline-radio', options: ['none', 'default', 'subtle'] },
    text: { control: 'text' },
  },
  args: { padding: 'md', surface: 'subtle', text: 'Tangerine' },
  render: (args) => html`<tg-box padding=${args['padding']} surface=${args['surface']}>${args['text']}</tg-box>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
