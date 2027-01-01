import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/stack.js';
import '@auronforge/tangerine-components/box.js';

// Story do Stack usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['stack-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-stack',
  title: 'Components/Stack',
  component: 'tg-stack',
  tags: ['autodocs'],
  argTypes: {
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    gap: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'inline-radio', options: ['start', 'center', 'end', 'between'] },
    wrap: { control: 'boolean' },
  },
  args: { direction: 'column', gap: 'md', align: 'stretch', justify: 'start', wrap: false },
  render: (args) => html`<tg-stack direction=${args['direction']} gap=${args['gap']} align=${args['align']} justify=${args['justify']} ?wrap=${args['wrap']}>
    ${[1, 2, 3].map((n) => html`<tg-box padding="sm" surface="subtle">Tangerine ${n}</tg-box>`)}
  </tg-stack>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
