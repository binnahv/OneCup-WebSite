# Roadmap

Visão das próximas entregas. O detalhe de cada sprint fica em [`docs/sprints/`](docs/sprints/).

## ✅ v1.0.0 — MVP (Sprint 00)
Reservas de mesa, login da reserva e fila de espera com Node.js, Express e MongoDB.

## 🟡 v1.1.0 — Base sólida (Sprint 01)
Padrão de commits, documentação de processo, correções de segurança e API documentada corretamente.

## ⬜ v1.2.0 — Qualidade (Sprint 02)
- Testes automatizados da API com **Jest + Supertest** (criar reserva, reserva duplicada, fila)
- **ESLint + Prettier** com `npm run lint`
- ~~Validação dos dados de entrada no servidor~~ ✅ adiantado na Sprint 01
- ~~Respostas de erro padronizadas e em português~~ ✅ adiantado na Sprint 01

## ⬜ v1.3.0 — Experiência do usuário (Sprint 03)
- ~~Mostrar a posição na fila em tempo real~~ ✅ adiantado na Sprint 01
- ~~Feedback visual de carregamento e erro nos formulários~~ ✅ adiantado na Sprint 01
- ~~Layout responsivo revisado para celular~~ ✅ adiantado na Sprint 01
- Revisão de acessibilidade com leitor de tela e teste de contraste
- Gerar o QR Code da recepção apontando para `/fila`

## ⬜ v2.0.0 — Painel da cafeteria (Sprint 04+)
- Área administrativa (com login da equipe) para confirmar reservas, ver os telefones e **chamar o próximo da fila** (status `notified`)
- Proteger `GET /api/queue` e `GET /api/reservations`, hoje abertos
- Política de no-show (liberar a mesa após o tempo de tolerância)
- Deploy público (ex.: Render ou Railway) com link no README

## 💡 Ideias (sem data)
- Notificação por e-mail ou WhatsApp quando chegar a vez na fila
- Docker para subir app + MongoDB com um comando
- Swagger/OpenAPI gerado a partir das rotas
