// Arquivo gerado por tools/gerar-adaptadores.mjs a partir do custom-elements.json. Não edite à mão.
import { createComponent, type EventName } from '@lit/react';
import React from 'react';
import { TgTextInput as TgTextInputElemento } from '@auronforge/tangerine-components';
import { controlarCampo } from '../campo-controlado.js';

/** Evento do campo: `currentTarget` é o elemento, para `e.currentTarget.value`. */
type EventoDoCampo = Event & { currentTarget: TgTextInputElemento };

const TgTextInputBase = createComponent({
  tagName: 'tg-text-input',
  elementClass: TgTextInputElemento,
  react: React,
  events: { onInput: 'input' as EventName<EventoDoCampo>, onChange: 'change' as EventName<EventoDoCampo> },
});

/**
 * Adaptador React de <tg-text-input>. `onInput` dispara a cada alteração e `onChange`, na confirmação (como na web, não como o `onChange` do React).
 * Com `value`, o campo é controlado: mostra sempre o estado do React (atualize-o no `onInput`). Sem `value`, é não controlado.
 */
export const TgTextInput = controlarCampo(TgTextInputBase, 'value', ['input', 'change']);
