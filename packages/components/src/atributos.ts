import { avisar } from './registro.js';

/**
 * Conversor de atributo de lista fechada (interno, fora do `index.ts` e dos `exports`). Valor fora da lista cai no padrão e avisa,
 * só em desenvolvimento. `tag` e `nome` aparecem no aviso: `<tg-text> size="x" é inválido; usando "md". Valores aceitos: ...`.
 */
export function converterLista<T extends string>(tag: string, nome: string, validos: readonly T[], padrao: T) {
  return {
    fromAttribute(valor: string | null): T {
      if (valor === null) return padrao;
      if ((validos as readonly string[]).includes(valor)) return valor as T;
      avisar(`<${tag}> ${nome}="${valor}" é inválido; usando "${padrao}". Valores aceitos: ${validos.join(', ')}.`);
      return padrao;
    },
  };
}
