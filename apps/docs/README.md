# docs

Esqueleto da aplicação. Conteúdo chega nas próximas entregas.

## Componente novo na documentação

Cada componente publicado precisa de uma entrada em `src/lib/componentes.mjs` (grupo, estado, nome e descrição curta nos três idiomas, prévia do cartão) e da página `src/content/docs/componentes/<slug>.mdx` em pt, `en/` e `es/`. O registro alimenta o menu lateral, os cartões da página `/componentes/` e os destaques da home; não edite o `sidebar` do `astro.config.mjs`. O teste `test/secoes.test.mjs` falha se o componente publicado não estiver no registro ou se faltar uma página.
