import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@auronforge/tangerine-components/checkbox-group.js';

// Story do Checkbox Group usada pelo "Abrir no playground" da documentação. Nomes de stories ficam em inglês (DA-33).
const meta: Meta = {
  // Literal de propósito (o indexador lê o meta sem executar o arquivo).
  // Deve ser igual a STORIES_DA_DOCUMENTACAO['checkbox-group-playground'].meta; o teste do Storybook confere no index.json.
  id: 'components-checkbox-group',
  title: 'Components/Checkbox Group',
  component: 'tg-checkbox-group',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    selectAll: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
  },
  args: { label: 'Interesses', selectAll: true, required: false, disabled: false, orientation: 'vertical' },
  render: (args) => html`<tg-checkbox-group label=${args['label']} orientation=${args['orientation']} ?select-all=${args['selectAll']} ?required=${args['required']} ?disabled=${args['disabled']}>
    <tg-checkbox value="esporte" label="Esporte" checked></tg-checkbox>
    <tg-checkbox value="musica" label="Música"></tg-checkbox>
    <tg-checkbox value="cinema" label="Cinema"></tg-checkbox>
  </tg-checkbox-group>`,
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {};
