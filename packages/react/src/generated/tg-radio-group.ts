// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.
import { createComponent, type EventName } from '@lit/react';
import React from 'react';
import { TgRadioGroup as TgRadioGroupElemento } from '@auronforge/tangerine-components';
import { controlarCampo } from '../campo-controlado.js';

/** Evento do campo: `currentTarget` é o elemento, para `e.currentTarget.value`. */
type EventoDoCampo = Event & { currentTarget: TgRadioGroupElemento };

const TgRadioGroupBase = createComponent({
  tagName: 'tg-radio-group',
  elementClass: TgRadioGroupElemento,
  react: React,
  events: { onInput: 'input' as EventName<EventoDoCampo>, onChange: 'change' as EventName<EventoDoCampo> },
});

/**
 * Adaptador React de <tg-radio-group>. `onInput` dispara a cada alteração e `onChange`, na confirmação (como na web, não como o `onChange` do React).
 * Com `value`, o campo é controlado: mostra sempre o estado do React (atualize-o no `onInput`). Sem `value`, é não controlado.
 */
export const TgRadioGroup = controlarCampo(TgRadioGroupBase, 'value', ['input', 'change']);
