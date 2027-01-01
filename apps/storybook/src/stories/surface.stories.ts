import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/surface.js';

// Story da Surface usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['surface-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-surface',
  title: 'Components/Surface',
  component: 'tg-surface',
  tags: ['autodocs'],
  argTypes: {
    elevation: { control: 'inline-radio', options: ['none', 'low', 'high'] },
    padding: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    surface: { control: 'inline-radio', options: ['none', 'raised', 'subtle'] },
    text: { control: 'text' },
  },
  args: { elevation: 'low', padding: 'md', surface: 'raised', text: 'Tangerine' },
  render: (args) => html`<tg-surface elevation=${args['elevation']} padding=${args['padding']} surface=${args['surface']}>${args['text']}</tg-surface>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
