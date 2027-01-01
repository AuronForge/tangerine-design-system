// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.
import { createComponent, type EventName } from '@lit/react';
import React from 'react';
import { TgChip as TgChipElemento } from '@auronforge/tangerine-components';

/** Evento do elemento: `currentTarget` é o elemento. */
type EventoDeTgChip = Event & { currentTarget: TgChipElemento };

/** Adaptador React de <tg-chip>. Eventos: `onChange` (change), `onRemove` (tg-remove). */
export const TgChip = createComponent({ tagName: 'tg-chip', elementClass: TgChipElemento, react: React, events: { onChange: 'change' as EventName<EventoDeTgChip>, onRemove: 'tg-remove' as EventName<EventoDeTgChip> } });
