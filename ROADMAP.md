# Roadmap

Visão das próximas entregas. O detalhe de cada sprint fica em [`docs/sprints/`](docs/sprints/).

## ✅ v1.0.0 — MVP (Sprint 00)
Reservas de mesa, login da reserva e fila de espera com Node.js, Express e MongoDB.

## 🟡 v1.1.0 — Base sólida (Sprint 01)
Padrão de commits, documentação de processo, correções de segurança e API documentada corretamente.

## ⬜ v1.2.0 — Qualidade (Sprint 02)
- Testes automatizados da API com **Jest + Supertest** (criar reserva, reserva duplicada, fila)
- **ESLint + Prettier** com `npm run lint`
- Validação dos dados de entrada (data no passado, número de pessoas, formato de e-mail e telefone)
- Respostas de erro padronizadas (`{ "error": "mensagem" }`) e mensagens em português

## ⬜ v1.3.0 — Experiência do usuário (Sprint 03)
- Mostrar a posição na fila em tempo real
- Feedback visual de carregamento e erro nos formulários
- Layout responsivo revisado para celular
- Acessibilidade básica (labels, contraste, navegação por teclado)

## ⬜ v2.0.0 — Painel da cafeteria (Sprint 04+)
- Área administrativa para confirmar reservas e chamar o próximo da fila
- Política de no-show (liberar a mesa após o tempo de tolerância)
- Deploy público (ex.: Render ou Railway) com link no README

## 💡 Ideias (sem data)
- Notificação por e-mail ou WhatsApp quando chegar a vez na fila
- Docker para subir app + MongoDB com um comando
- Swagger/OpenAPI gerado a partir das rotas
