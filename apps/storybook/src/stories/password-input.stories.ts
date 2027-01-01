import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/password-input.js';

// Story do Password Input usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['password-input-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-password-input',
  title: 'Components/Password Input',
  component: 'tg-password-input',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    hint: { control: 'text' },
    revealed: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  args: { label: 'Senha', hint: 'Mínimo de 8 caracteres', revealed: false, disabled: false, required: false },
  render: (args) =>
    html`<tg-password-input label=${args['label']} hint=${args['hint']} ?revealed=${args['revealed']} ?disabled=${args['disabled']} ?required=${args['required']} autocomplete="new-password"></tg-password-input>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
