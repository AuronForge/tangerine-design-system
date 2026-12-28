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

O `CHANGELOG.md` da raiz é **gerado a cada versão final**. Não edite esse arquivo em PR de história: o que aparece nele é o título do commit, então escreva o `feat`, o `fix` ou o `perf` para quem usa os pacotes.

1. O fluxo Release publica a versão e cria a GitHub Release com os commits, como sempre.
2. O workflow `Changelog` acrescenta a seção da versão e abre um PR `docs:` em rascunho para `develop`, no ramo `chore/changelog`. Esse PR passa pelos mesmos gates de qualquer PR de história (QA, TechLead, PM, Arquiteto e Release Manager).
3. Com os gates aprovados, o PR sai do rascunho. O Mantenedor usa "Approve workflows to run" para o CI rodar, se ainda não rodou, e faz o merge logo depois da publicação. Se o botão não aparecer, fechar e reabrir o PR também aciona o CI.

Ficam de fora os commits de escopo `docs`, `storybook`, `release`, `tools` e `ci`, que não chegam aos pacotes; a lista completa está na GitHub Release. As RCs não entram no arquivo. Quebra precisa do rodapé `BREAKING CHANGE:` com o passo de migração, que vai para o topo da seção.

Se uma versão precisar de texto próprio, escreva a seção antes da publicação com o título `## [x.y.z] - em validação`: o workflow mantém o texto e troca só a data e o link. Outros títulos, como "Não publicado", param o gerador; o teste CT-27.04 os barra antes do merge.
