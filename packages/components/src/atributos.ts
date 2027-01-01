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

/** Conversor de atributo inteiro numa faixa fechada (colunas e `span` do Grid). Fora dela cai no padrão e avisa. */
export function converterInteiro(tag: string, nome: string, minimo: number, maximo: number, padrao: number) {
  return {
    fromAttribute(valor: string | null): number {
      if (valor === null) return padrao;
      const numero = Number(valor);
      if (Number.isInteger(numero) && numero >= minimo && numero <= maximo) return numero;
      avisar(`<${tag}> ${nome}="${valor}" é inválido; usando "${padrao}". Valores aceitos: inteiros de ${minimo} a ${maximo}.`);
      return padrao;
    },
  };
}
