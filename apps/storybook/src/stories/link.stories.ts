import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import '@auronforge/tangerine-components/link.js';

// Story do Link usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['link-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-link',
  title: 'Components/Link',
  component: 'tg-link',
  tags: ['autodocs'],
  argTypes: {
    href: { control: 'text' },
    target: { control: 'inline-radio', options: ['', '_blank'] },
    text: { control: 'text' },
  },
  args: { href: '/licencas', target: '', text: 'Licenças' },
  render: (args) => html`<tg-link href=${args['href']} target=${args['target'] || nothing}>${args['text']}</tg-link>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
