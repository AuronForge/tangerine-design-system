# Contribuindo com o Tangerine

## Título do PR e versão

O merge é sempre por squash, então o **título do PR** vira o commit de `develop` e é ele que o Nx Release lê.
Formato: `tipo(escopo): descrição`, com o **tipo** em `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `build`, `ci` ou `perf`.
O **escopo é opcional e só em minúsculas** (letras, números, `.`, `_`, `/` e `-`). Use `!` depois do tipo ou o rodapé `BREAKING CHANGE:` para quebra.

## Como cada tipo afeta a versão

Todos os pacotes publicados têm sempre a mesma versão (grupo fixo do Nx Release). Em 0.x:

| Commit | Efeito | Entra no changelog |
| --- | --- | --- |
| `feat!` ou `BREAKING CHANGE:` | sobe o `minor` (0.1.0 para 0.2.0) | sim |
| `feat` | sobe o `minor` (0.0.1 para 0.1.0) | sim, em "Funcionalidades" |
| `fix` | sobe o `patch` | sim, em "Correções" |
| `perf` | sobe o `patch` | sim, em "Desempenho" |
| `docs`, `chore`, `ci`, `test`, `build`, `refactor`, `style` | não gera versão | não |

O escopo (`feat(tokens): ...`) não interfere na versão: vale o tipo, em qualquer escopo.

Em 0.x, quebra e funcionalidade sobem o `minor` e correção sobe o `patch` (decisão do Mantenedor).
Para isso o `nx.json` marca `feat` como `major`, que o Nx reduz a `minor` enquanto a versão é 0.x. **Na 1.0.0 é preciso trocar `feat` para `minor` no `nx.json`**, senão toda funcionalidade viraria `major`.

O job `simulacao-release` roda em PR para `develop` e `release`, mostra a versão calculada e não publica nada.

## CHANGELOG.md

O `CHANGELOG.md` da raiz conta, em português e para quem usa os pacotes, o que muda em cada versão. Ele é escrito à mão, **uma vez por release**, e não em cada PR de história, para não gerar conflito de merge entre PRs abertos:

1. Antes do PR que promove `develop` para `release`, um PR `docs:` transforma "Não publicado" na seção da nova versão, como "em validação", com o que entra nela.
2. Depois da publicação final, o PR que sincroniza `main` em `develop` troca "em validação" pela data e atualiza o link de comparação.

Só entra o que muda para o consumidor: componente, propriedade, token, dependência ou correção visível. Quebra traz o passo de migração. O corpo das GitHub Releases, que a página Changelog da documentação mostra, continua gerado pelo Nx Release a partir dos commits.
