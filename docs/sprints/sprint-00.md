# Sprint 00 — MVP de reservas e fila

**Período:** até 09/12/2026 (registro retroativo)
**Objetivo da sprint:** ter o fluxo básico de reserva de mesa e fila de espera funcionando com Node.js, Express e MongoDB.

## Entregue

| Tarefa | Tipo |
|--------|------|
| API de reservas: criar, listar, editar, cancelar | feat |
| Login da reserva com senha (hash com bcrypt) | feat |
| Bloqueio de mais de uma reserva por e-mail | feat |
| API da fila de espera: entrar, listar, sair | feat |
| Telas: início, reservar mesa, login da reserva, fila, confirmações | feat |
| Conexão com MongoDB Atlas via `.env` | chore |
| README, guia de instalação, referência da API e guia de contribuição | docs |

## Retrospectiva

| 👍 Foi bem | 👎 Pode melhorar | 🎯 Ação |
|-----------|------------------|---------|
| Fluxo principal funcionando de ponta a ponta | Commits sem padrão (`modified: README.md`) | Adotar Conventional Commits com validação automática |
| Senhas de reserva salvas com hash | Um `.env` chegou a ser commitado e `node_modules` também | `.gitignore` completo + `.env.example` + checklist no PR |
| Documentação inicial criada | A referência da API não bate com as rotas reais | Revisar a API_REFERENCE na Sprint 01 |
| | Trabalho feito direto na `main` | Usar branches e Pull Requests |
