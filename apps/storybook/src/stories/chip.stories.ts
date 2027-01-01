import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/chip.js';

// Story do Chip usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['chip-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-chip',
  title: 'Components/Chip',
  component: 'tg-chip',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    selectable: { control: 'boolean' },
    selected: { control: 'boolean' },
    removable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { label: 'Filtro', selectable: false, selected: false, removable: true, disabled: false },
  render: (args) => html`<tg-chip label=${args['label']} ?selectable=${args['selectable']} ?selected=${args['selected']} ?removable=${args['removable']} ?disabled=${args['disabled']}></tg-chip>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
