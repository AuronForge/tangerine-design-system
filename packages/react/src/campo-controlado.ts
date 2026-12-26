import React from 'react';

type Propriedade = 'value' | 'checked';

/**
 * Faz o campo ser controlado de verdade (DA-47b, D2): quando o produto passa `value` (ou `checked`), o campo mostra sempre o
 * estado do React. O valor da prop é escrito no elemento a cada render e reaplicado depois de cada evento, para o caso em que o
 * estado não mudou (o campo que ignora a digitação volta ao valor do estado). Sem a prop, o campo é não controlado.
 *
 * Interno ao adaptador gerado; o produto usa `TgTextInput` e os outros campos.
 */
export function controlarCampo<C extends React.ForwardRefExoticComponent<any>>(Base: C, propriedade: Propriedade, eventos: readonly string[]): C {
  const nomes: Record<string, string> = { input: 'onInput', change: 'onChange' };
  const Controlado = React.forwardRef<HTMLElement, Record<string, unknown>>(function Controlado(props, refExterna) {
    const elemento = React.useRef<(HTMLElement & Record<string, unknown>) | null>(null);
    // Valor da prop do render mais recente: a verificação depois do evento compara com ele, não com o de quando o evento chegou.
    const atual = React.useRef(props[propriedade]);
    atual.current = props[propriedade];

    // Sem dependências, de propósito: a cada render o elemento volta a mostrar o estado do React.
    React.useLayoutEffect(() => {
      const el = elemento.current;
      const valor = props[propriedade];
      if (el && valor !== undefined && el[propriedade] !== valor) el[propriedade] = valor;
    });

    const ouvintes: Record<string, unknown> = {};
    for (const evento of eventos) {
      const nome = nomes[evento] ?? `on${evento[0]!.toUpperCase()}${evento.slice(1)}`;
      const dono = props[nome] as ((e: Event) => void) | undefined;
      ouvintes[nome] = (e: Event) => {
        dono?.(e);
        const el = elemento.current;
        // O React processa o setState do produto antes desta microtarefa (o `input` é discreto, renderiza em microtarefa);
        // se o estado não mudou, o render não ocorre e o campo precisa voltar ao valor da prop.
        queueMicrotask(() => {
          const valor = atual.current;
          if (el && valor !== undefined && el[propriedade] !== valor) el[propriedade] = valor;
        });
      };
    }

    const ref = React.useCallback(
      (el: HTMLElement | null) => {
        elemento.current = el as (HTMLElement & Record<string, unknown>) | null;
        if (typeof refExterna === 'function') refExterna(el);
        else if (refExterna) (refExterna as React.MutableRefObject<HTMLElement | null>).current = el;
      },
      [refExterna],
    );
    return React.createElement(Base, { ...props, ...ouvintes, ref });
  });
  Controlado.displayName = Base.displayName;
  return Controlado as unknown as C;
}
