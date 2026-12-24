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
    color: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    variant: { control: 'inline-radio', options: ['filled', 'outlined', 'text'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { color: 'primary', variant: 'filled', size: 'md', type: 'button', disabled: false, label: 'Save' },
  render: (args) => html`<tg-button color=${args['color']} variant=${args['variant']} size=${args['size']} type=${args['type']} ?disabled=${args['disabled']} label=${args['label']}></tg-button>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};

const CORES = ['primary', 'secondary', 'tertiary'] as const;
const VARIANTES = ['filled', 'outlined', 'text'] as const;
const nome = (valor: string) => valor[0]!.toUpperCase() + valor.slice(1);
const linha = (conteudo: unknown) => html`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${conteudo}</div>`;

/** Os três tipos, na cor primária (a cor é um eixo e o tipo é outro: veja Colors e Matrix). */
export const Variants: Story = {
  render: () => linha(VARIANTES.map((v) => html`<tg-button variant=${v} label=${nome(v)}></tg-button>`)),
};

/** As três cores, no tipo preenchido. */
export const Colors: Story = {
  render: () => linha(CORES.map((c) => html`<tg-button color=${c} label=${nome(c)}></tg-button>`)),
};

/** As nove combinações de cor e tipo: uma linha por cor, uma coluna por tipo. */
export const Matrix: Story = {
  render: () => html`<div style="display:grid;gap:12px">${CORES.map((c) => linha(VARIANTES.map((v) => html`<tg-button color=${c} variant=${v} label=${`${nome(c)} ${v}`}></tg-button>`)))}</div>`,
};

export const Sizes: Story = {
  render: () => html`
    <div style="display:flex;gap:12px;align-items:center">
      <tg-button size="sm" label="Small"></tg-button>
      <tg-button size="md" label="Medium"></tg-button>
      <tg-button size="lg" label="Large"></tg-button>
    </div>`,
};

/** O desabilitado não tem cor: as nove combinações ficam iguais por tipo. */
export const Disabled: Story = {
  render: () => html`<div style="display:grid;gap:12px">${CORES.map((c) => linha(VARIANTES.map((v) => html`<tg-button color=${c} variant=${v} disabled label=${`${nome(c)} ${v}`}></tg-button>`)))}</div>`,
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
        <tg-button type="reset" variant="outlined" label="Reset"></tg-button>
      </div>
      <output aria-live="polite"></output>
    </form>`,
};

/** Roteiro NVDA (passo D2): o texto do slot vence o `label`. O leitor de tela deve anunciar "Cancelar", não "Fechar". */
export const SlotOverridesLabel: Story = {
  name: 'Slot text overrides label',
  render: () => html`<tg-button label="Fechar">Cancelar</tg-button>`,
};

/**
 * Roteiro NVDA (passo D5): `aria-label` no host não é repassado ao botão interno, então o botão fica sem nome.
 * O aviso no console (que aponta `accessibleLabel`) só existe em desenvolvimento: aparece com `npm run storybook`, não na prévia publicada.
 */
export const AriaLabelOnHost: Story = {
  name: 'aria-label on the host (warns)',
  render: () => html`<tg-button aria-label="Fechar"></tg-button>`,
};
