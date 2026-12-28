/**
 * Desenho de um ícone: só nome e geometria, sem marcação.
 * Não existe export com todos os ícones: importe um módulo por ícone, como `@auronforge/tangerine-icons/fa/solid/eye.js`.
 */
export interface TangerineIcon {
  /** Nome do ícone no registro, em kebab-case: `eye`, `regular-eye`, `brands-github`. Ícones do produto usam um prefixo próprio. */
  readonly name: string;
  /** `viewBox` do SVG original, por exemplo `0 0 512 512`. */
  readonly viewBox: string;
  /** Um ou mais atributos `d` de `<path>`, preenchidos com `currentColor`. */
  readonly paths: readonly string[];
}
