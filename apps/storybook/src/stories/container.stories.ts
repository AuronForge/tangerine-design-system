import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/container.js';
import '@auronforge/tangerine-components/box.js';

// Story do Container usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['container-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-container',
  title: 'Components/Container',
  component: 'tg-container',
  tags: ['autodocs'],
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl', 'full'] } },
  args: { size: 'sm' },
  render: (args) => html`<tg-container size=${args['size']}><tg-box padding="md" surface="subtle">Tangerine</tg-box></tg-container>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
