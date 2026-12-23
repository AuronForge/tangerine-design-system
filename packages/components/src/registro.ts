/** Aviso `[tangerine]` no console, só em desenvolvimento. Bundlers trocam `process.env.NODE_ENV` e removem o aviso em produção. */
declare const process: { env: { NODE_ENV?: string } };

export const emDesenvolvimento = (() => {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    // Sem bundler (módulo direto no navegador): não há `process`, os avisos ficam ligados.
    return true;
  }
})();

export function avisar(mensagem: string): void {
  if (emDesenvolvimento) console.warn(`[tangerine] ${mensagem}`);
}

/** Registra a tag. Se já existir, avisa e não redefine nada (DA-22). */
export function registrar(tag: string, classe: CustomElementConstructor): void {
  // Sem DOM (servidor ou teste de importação): importar o pacote não pode quebrar.
  if (typeof customElements === 'undefined') return;
  if (customElements.get(tag)) {
    console.warn(`[tangerine] <${tag}> já está registrado; o registro repetido foi ignorado.`);
    return;
  }
  customElements.define(tag, classe);
}
