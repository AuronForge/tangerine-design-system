import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/text-input.js';

// Story do Text Input usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['text-input-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-text-input',
  title: 'Components/Text Input',
  component: 'tg-text-input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  args: { label: 'Nome', hint: 'Como está no documento', disabled: false, required: false },
  render: (args) => html`<tg-text-input label=${args['label']} hint=${args['hint']} ?disabled=${args['disabled']} ?required=${args['required']}></tg-text-input>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
