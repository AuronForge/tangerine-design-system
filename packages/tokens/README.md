# @auronforge/tangerine-tokens

Tokens e tema padrão do Tangerine Design System (AuronForge).

## Arquivos públicos

| Caminho | O que é |
| --- | --- |
| `@auronforge/tangerine-tokens/tangerine.css` | Variáveis semânticas `--tg-*`, em claro e escuro (`data-tg-mode`). Primitivos não viram variável. |
| `@auronforge/tangerine-tokens/theme-template.css` | Lista oficial do que um produto pode sobrescrever, com as variáveis comentadas. |
| `@auronforge/tangerine-tokens/tokens.json` | Tokens resolvidos (DTCG 2025.10). Formato experimental em 0.x. |

Os nomes seguem `--tg-{categoria}-{papel}-{variante}-{estado}`, em inglês e kebab-case. O estado `default` não aparece no nome (`--tg-color-action-primary`).

## Para quem mantém o pacote

- A origem é `src/tokens/*.tokens.json` (DTCG 2025.10). `marca/tokens` fica congelada como histórico da marca.
- `nx build tangerine-tokens` regenera `generated/` (que é versionado) e copia os arquivos para `dist/`.
- `nx test tangerine-tokens` falha se `generated/` estiver diferente da saída do build, ou seja, se alguém editar um arquivo gerado à mão.
- Em `src/tokens`, um caminho que é token e grupo ao mesmo tempo usa `$root` (por exemplo `color.action.primary.$root` e `color.action.primary.hover`).
- Movimento, z-index e breakpoint existem só em `tokens.json`: não viram variável CSS. Os componentes recebem movimento e z-index resolvidos no build (DA-37), então o `dist` de `tangerine-components` nunca importa este pacote.
