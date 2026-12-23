import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/button.js';

// Story do Button usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito: o indexador do Storybook lê o meta sem executar o arquivo, então não aceita expressão aqui.
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['button-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-button',
  title: 'Components/Button',
  component: 'tg-button',
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { variant: 'primary', size: 'md', type: 'button', disabled: false, label: 'Save' },
  render: (args) => html`<tg-button variant=${args['variant']} size=${args['size']} type=${args['type']} ?disabled=${args['disabled']} label=${args['label']}></tg-button>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => html`
    <div style="display:flex;gap:12px;align-items:center">
      <tg-button variant="primary" label="Primary"></tg-button>
      <tg-button variant="secondary" label="Secondary"></tg-button>
      <tg-button variant="tertiary" label="Tertiary"></tg-button>
    </div>`,
};

export const Sizes: Story = {
  render: () => html`
    <div style="display:flex;gap:12px;align-items:center">
      <tg-button size="sm" label="Small"></tg-button>
      <tg-button size="md" label="Medium"></tg-button>
      <tg-button size="lg" label="Large"></tg-button>
    </div>`,
};

export const Disabled: Story = {
  render: () => html`
    <div style="display:flex;gap:12px;align-items:center">
      <tg-button variant="primary" disabled label="Primary"></tg-button>
      <tg-button variant="secondary" disabled label="Secondary"></tg-button>
      <tg-button variant="tertiary" disabled label="Tertiary"></tg-button>
    </div>`,
};

/** Formulário com botão de envio (`type="submit"`): o roteiro de teclado da QA (passo T6) usa esta story. */
export const FormSubmit: Story = {
  name: 'Form with submit button',
  render: () => html`
    <form
      style="display:grid;gap:12px;min-width:16rem"
      @submit=${(evento: SubmitEvent) => {
        evento.preventDefault();
        const resultado = (evento.target as HTMLFormElement).querySelector('output');
        if (resultado) resultado.textContent = 'Form submitted';
      }}
    >
      <label>Name <input name="name" required /></label>
      <div style="display:flex;gap:12px">
        <tg-button type="submit" label="Submit"></tg-button>
        <tg-button type="reset" variant="secondary" label="Reset"></tg-button>
      </div>
      <output aria-live="polite"></output>
    </form>`,
};
