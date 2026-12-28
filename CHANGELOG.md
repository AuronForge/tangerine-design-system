# Changelog

O que muda em cada versão do Tangerine para quem usa os pacotes. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e as versões seguem o [SemVer](https://semver.org/lang/pt-BR/).

Os cinco pacotes (`tokens`, `icons`, `components`, `react` e `angular`) têm sempre a mesma versão. Enquanto a versão for 0.x, uma quebra sobe o `minor`. A lista completa de commits de cada versão está nas [GitHub Releases](https://github.com/AuronForge/tangerine-design-system/releases).

## [Não publicado]

### Adicionado

- **Checkbox** (`tg-checkbox`): caixa de seleção com estado misto, rótulo, dica e erro, que participa do formulário. Tem adaptador para React e, no Angular, a diretiva `TgCheckedAccessor`.

## [0.2.0] - em validação

Disponível como `0.2.0-rc.1` desde 28/12/2026, com `npm install @auronforge/tangerine-<pacote>@next`.

### Adicionado

- **Ícones** (`tg-icon`): os 2.060 ícones gratuitos do Font Awesome Free 6.7.2 no pacote `tangerine-icons`, um módulo por ícone. O produto registra só os que usa, com `registerIcons`. Os logotipos de marcas pertencem aos respectivos titulares: veja os avisos na página Licenças da documentação.
- **Título e texto** (`tg-heading` e `tg-text`): no título, o nível semântico é independente do tamanho visual. No texto, tamanho, peso, fonte e tom são independentes.
- **Link** (`tg-link`): avisa quando abre em nova aba. Endereços com esquema não permitido, como `javascript:`, aparecem como texto, sem link.
- **Botão de ícone** (`tg-icon-button`): as mesmas cores, variantes e tamanhos do Button, com nome acessível obrigatório em `label`.
- **Campo de texto** (`tg-text-input`): rótulo, dica, erro e validação nativa, dentro de qualquer formulário HTML.
- **React:** adaptadores dos novos componentes. O campo de texto funciona como campo controlado.
- **Angular:** diretiva `TgValueAccessor`, que liga o campo de texto a `formControl`, `formControlName`, `ngModel` e `[(value)]`.

### Alterado

- **Angular:** o `tangerine-angular` passa a exigir `@angular/forms`, do Angular 21 ou 22, como peer dependency.

### Limitações conhecidas

- Os testes com o leitor de tela NVDA e com o alto contraste do Windows ainda não foram feitos.

## [0.1.0] - 2026-12-24

Primeira versão com componentes. As versões 0.0.x não tinham componentes nem tokens, então não há o que migrar.

### Adicionado

- **Button** (`tg-button`): cor (`primary`, `secondary`, `tertiary`) e variante (`filled`, `outlined`, `text`) em propriedades separadas, três tamanhos e os tipos `submit` e `reset` de formulário.
- **Tokens:** cores, tipografia, espaçamento, tamanho, borda, raio e sombra em variáveis CSS `--tg-*`, com modo claro, escuro e automático.
- **Tema do produto:** modelo `theme-template.css` para sobrescrever só os tokens necessários.
- **Fontes:** `fonts.css` opcional, com Geist e Geist Mono.
- **Idiomas:** textos dos componentes em português, inglês e espanhol, conforme o `lang` da página, com sobrescrita pelo produto.
- **React e Angular:** adaptadores gerados a partir dos componentes.
- **CDN:** arquivo `tangerine.js`, que registra os componentes sem etapa de build.

### Limitações conhecidas

- Os testes do Button com o leitor de tela NVDA não foram feitos antes da publicação.

## [0.0.3] - 2026-12-20

### Corrigido

- Página inicial, endereço de issues e palavras-chave dos cinco pacotes no npm.

## [0.0.2] - 2026-12-13

Primeira publicação pelo fluxo automático de release, com a origem do pacote registrada no npm. Ainda sem componentes.

## [0.0.1] - 2026-12-13

Primeira publicação dos cinco pacotes no npm, ainda sem componentes.

[Não publicado]: https://github.com/AuronForge/tangerine-design-system/compare/v0.2.0-rc.1...develop
[0.2.0]: https://github.com/AuronForge/tangerine-design-system/compare/v0.1.0...v0.2.0-rc.1
[0.1.0]: https://github.com/AuronForge/tangerine-design-system/compare/v0.0.3...v0.1.0
[0.0.3]: https://github.com/AuronForge/tangerine-design-system/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/AuronForge/tangerine-design-system/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/AuronForge/tangerine-design-system/releases/tag/v0.0.1
