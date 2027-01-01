import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/radio-group.js';
import '@auronforge/tangerine-components/radio.js';

// Story do Radio Group usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['radio-group-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-radio-group',
  title: 'Components/Radio Group',
  component: 'tg-radio-group',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    value: { control: 'inline-radio', options: ['basico', 'pro', 'empresa'] },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Plano', value: 'pro', disabled: false },
  render: (args) => html`<tg-radio-group label=${args['label']} value=${args['value']} ?disabled=${args['disabled']}><tg-radio value="basico">Básico</tg-radio><tg-radio value="pro">Pro</tg-radio><tg-radio value="empresa">Empresa</tg-radio></tg-radio-group>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
