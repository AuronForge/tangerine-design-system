import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/grid.js';
import '@auronforge/tangerine-components/box.js';

// Story do Grid usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['grid-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-grid',
  title: 'Components/Grid',
  component: 'tg-grid',
  tags: ['autodocs'],
  argTypes: {
    columns: { control: { type: 'number', min: 1, max: 12 } },
    gap: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    span: { control: { type: 'number', min: 1, max: 12 } },
  },
  args: { columns: 3, gap: 'md', span: 2 },
  render: (args) => html`<tg-grid columns=${args['columns']} gap=${args['gap']}>
    <tg-grid-item span=${args['span']}><tg-box padding="sm" surface="subtle">Tangerine 1</tg-box></tg-grid-item>
    ${[2, 3, 4].map((n) => html`<tg-box padding="sm" surface="subtle">Tangerine ${n}</tg-box>`)}
  </tg-grid>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
