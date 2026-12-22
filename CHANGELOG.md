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

- Novo visual mantendo a identidade (logo, tons de café e fundo de grãos), com **tema escuro** e botão para alternar
- Loader animado com xícara e grão de café
- Formulários em **modais** na tela inicial (viram "bottom sheet" no celular)
- Calendário sempre aberto + horários agrupados em manhã, tarde e noite
- Reserva em 2 etapas, com resumo antes de confirmar
- **Código de acesso de 6 dígitos** para consultar, alterar e cancelar a reserva (substitui a senha)
- Tela da fila com posição em tempo real (atualiza a cada 15 s) e aviso quando chega a vez
- Editar dados e sair da fila protegidos por token salvo no aparelho
- Links curtos `/fila`, `/reservar` e `/minha-reserva` (o `/fila` serve para o QR Code)
- Limite de 5 tentativas erradas de código a cada 15 minutos

### Alterado
- **E-mail deixou de ser obrigatório.** A fila pede só nome e telefone; a reserva usa o telefone como identificação
- Uma reserva ativa por **telefone** (antes era por e-mail)
- Cancelar uma reserva ou sair da fila marca o registro como cancelado/removido em vez de apagar
- Atendimento preferencial agora é salvo no banco e passa na frente da fila comum
- Mensagens de erro da API em português
- `alert()` e `confirm()` trocados por toasts e modais de confirmação

### Corrigido
- A `MONGODB_URI` (que contém a senha do banco) não é mais impressa no console
- CSS e imagens não carregavam fora do Live Server (caminhos `../public/...`)
- As telas chamavam a API sempre em `localhost:3000`
- Qualquer pessoa com o ID conseguia alterar ou cancelar reservas e entradas da fila
- A senha da reserva ficava salva em texto puro no `localStorage`
- Hash da senha era devolvido na resposta do `PUT /api/reservations/:id`
- Validação de data no passado, horário fora do expediente e número de pessoas no servidor

### Removido
- Dependências não usadas: `mysql`, `mysql2`, `sequelize`, `sqlite`, `sqlite3`
- Opções obsoletas `useNewUrlParser` e `useUnifiedTopology` do Mongoose
- Páginas `FilaEspera.html`, `ReservarMesa.html` e `LoginReserva.html` (viraram modais; os endereços antigos redirecionam)
- CSS não usados (`style.css`, `reservaconfirmada.css`)

## [1.0.0] - 2026-12-09

### Adicionado
- Criação, listagem, edição e cancelamento de reservas
- Login da reserva com senha protegida por hash (bcrypt)
- Limite de uma reserva ativa por e-mail
- Fila de espera: entrar, listar e sair
- Telas de reserva, login, fila e confirmações
- README, guia de instalação, referência da API e guia de contribuição
