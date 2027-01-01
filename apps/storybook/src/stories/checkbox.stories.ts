import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/checkbox.js';

// Story do Checkbox usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['checkbox-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-checkbox',
  title: 'Components/Checkbox',
  component: 'tg-checkbox',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Receber novidades', hint: 'No máximo uma por semana', checked: false, indeterminate: false, disabled: false },
  render: (args) => html`<tg-checkbox label=${args['label']} hint=${args['hint']} ?checked=${args['checked']} ?indeterminate=${args['indeterminate']} ?disabled=${args['disabled']}></tg-checkbox>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
