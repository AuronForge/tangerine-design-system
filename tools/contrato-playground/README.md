# @auronforge/tangerine-contrato-playground

Pacote privado, sem build e sem publicação. Guarda o contrato entre a documentação e o Storybook (DA-35, DA-44):

- `GLOBAIS`: os globais `theme`, `mode` e `locale` e os valores que a documentação envia por URL (`?globals=locale:es;theme:b;mode:dark`).
- `STORIES_DA_DOCUMENTACAO` e `idDaStory`: as stories que a documentação liga. O Storybook usa o `meta` e o nome da story; a documentação monta o endereço com o mesmo mapa.

Nenhum dos dois apps importa o outro (DA-34): ambos dependem deste pacote com `file:../../tools/contrato-playground`.
Renomear um global, um valor ou uma story é uma quebra: o teste do Storybook confere que os ids existem no `index.json`.
