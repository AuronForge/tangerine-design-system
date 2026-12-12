# Tangerine Design System

[![CI](https://github.com/AuronForge/tangerine-design-system/actions/workflows/pr.yml/badge.svg)](https://github.com/AuronForge/tangerine-design-system/actions/workflows/pr.yml)
![Licença: Proprietária](https://img.shields.io/badge/licen%C3%A7a-Propriet%C3%A1ria-lightgrey)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Nx](https://img.shields.io/badge/Nx-24-143055?logo=nx&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22+-5FA04E?logo=nodedotjs&logoColor=white)
![npm workspaces](https://img.shields.io/badge/npm-workspaces-CB3837?logo=npm&logoColor=white)
![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)

Sistema de design da AuronForge: componentes web com Lit e Shadow DOM, tokens de design e temas claro e escuro, feitos para os produtos internos. Cada componente é um custom element com prefixo `tg-`, que funciona em HTML puro e tem adaptadores para React e Angular.

> **Estado do projeto:** em construção. A fundação do repositório (monorepo, CI e release) está sendo montada e ainda não há componente publicado. Seções marcadas como "a definir" são preenchidas à medida que cada entrega chega.

## Exemplo de uso

A definir na primeira entrega de componente (um componente renderizado, com o HTML que o produz).

## Instalação

```bash
npm install @auronforge/tangerine-<pacote>
```

Pacotes e versão mínima do Node: a definir. O código fica em `packages/` (`tokens`, `icons`, `components`, `react` e `angular`), todos no escopo `@auronforge`.

## Início rápido

A definir: importar o pacote, usar o componente e seguir para a página dele na documentação.

## Casos de uso típicos

- Usar um componente em HTML puro.
- Usar com React ou Angular.
- Escrever um tema à mão, sobrescrevendo só os tokens necessários.
- Trocar o idioma (pt-BR, en e es).

Os guias correspondentes ficam na documentação, ainda a publicar.

## API

A API de cada componente (atributos, propriedades, eventos, slots, parts e tokens) fica na documentação, gerada do `custom-elements.json`. Este README não repete a lista.

## Opções

Tema, modo (claro, escuro ou automático) e idioma. Detalhes a definir junto com as entregas de tema e de idioma.

## Atributos e tokens

Ficam nas páginas de tokens e de temas da documentação, para não duplicar conteúdo aqui.

## Contribuição

O processo de desenvolvimento (papéis, fluxo de uma história, portões do PR, bugs e mudanças) está descrito em `processo/` do projeto. Ao abrir um PR, o título segue Conventional Commits; veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Issues

Problemas e sugestões vão como issue neste repositório do GitHub.

## Licença

Licença proprietária, titular AuronForge. O texto completo está em [LICENSE.md](LICENSE.md).

## Autor

José Eduardo Trindade E Marques  
Empresa: AuronForge  
Site: https://auronforge-site-institucional.vercel.app/  
E-mail: edu.temarques@gmail.com  
LinkedIn: https://linkedin.com/in/edu-marques29
