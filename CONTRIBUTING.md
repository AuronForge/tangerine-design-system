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
| `feat` | sobe o `patch` (0.0.1 para 0.0.2) | sim, em "Funcionalidades" |
| `fix` | sobe o `patch` | sim, em "Correções" |
| `perf` | sobe o `patch` | sim, em "Desempenho" |
| `docs`, `chore`, `ci`, `test`, `build`, `refactor`, `style` | não gera versão | não |

A regra de 0.x é a convenção padrão do Nx: quebra sobe o `minor` e funcionalidade sobe o `patch`.
Na 1.0.0 passa a ser a regra comum do SemVer (quebra sobe o `major`, funcionalidade o `minor`).

O job `simulacao-release` roda em PR para `develop` e `release`, mostra a versão calculada e não publica nada.
