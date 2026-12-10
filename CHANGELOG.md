# Changelog

Todas as mudanças relevantes deste projeto ficam registradas aqui.
O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Unreleased]

### Adicionado
- Padrão Conventional Commits validado com commitlint + husky (`docs/CONVENTIONAL_COMMITS.md`)
- Template de mensagem de commit (`.gitmessage`)
- Documentação de fluxo de trabalho, sprints e roadmap (`docs/WORKFLOW.md`, `docs/sprints/`, `ROADMAP.md`)
- Templates de issue e Pull Request no GitHub
- `.env.example` com as variáveis necessárias

### Removido
- Dependências não usadas: `mysql`, `mysql2`, `sequelize`, `sqlite`, `sqlite3`

## [1.0.0] - 2026-12-09

### Adicionado
- Criação, listagem, edição e cancelamento de reservas
- Login da reserva com senha protegida por hash (bcrypt)
- Limite de uma reserva ativa por e-mail
- Fila de espera: entrar, listar e sair
- Telas de reserva, login, fila e confirmações
- README, guia de instalação, referência da API e guia de contribuição
