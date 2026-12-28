// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.
import { createComponent, type EventName } from '@lit/react';
import React from 'react';
import { TgSwitch as TgSwitchElemento } from '@auronforge/tangerine-components';
import { controlarCampo } from '../campo-controlado.js';

/** Evento do campo: `currentTarget` é o elemento, para `e.currentTarget.checked`. */
type EventoDoCampo = Event & { currentTarget: TgSwitchElemento };

const TgSwitchBase = createComponent({
  tagName: 'tg-switch',
  elementClass: TgSwitchElemento,
  react: React,
  events: { onInput: 'input' as EventName<EventoDoCampo>, onChange: 'change' as EventName<EventoDoCampo> },
});

/**
 * Adaptador React de <tg-switch>. `onInput` dispara a cada alteração e `onChange`, na confirmação (como na web, não como o `onChange` do React).
 * Com `checked`, o campo é controlado: mostra sempre o estado do React (atualize-o no `onInput`). Sem `checked`, é não controlado.
 */
export const TgSwitch = controlarCampo(TgSwitchBase, 'checked', ['input', 'change']);
