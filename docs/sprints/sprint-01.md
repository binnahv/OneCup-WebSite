# Sprint 01 — Organização, segurança e documentação confiável

**Período:** 14/12/2026 – 27/12/2026
**Objetivo da sprint:** deixar o projeto seguro e fácil de entender para quem chega no repositório (recrutador, colega ou eu daqui a 6 meses).

## Backlog da sprint

| #  | Tarefa | Tipo | Tamanho | Status |
|----|--------|------|---------|--------|
| 1  | Padronizar commits com Conventional Commits + commitlint + husky | chore | P | ✅ Feito |
| 2  | Criar documentação de fluxo de trabalho, sprints e roadmap | docs | P | ✅ Feito |
| 3  | Templates de issue e Pull Request no GitHub | chore | P | ✅ Feito |
| 4  | Remover dependências de SQL não usadas (mysql, sequelize, sqlite) | build | P | ✅ Feito |
| 5  | Parar de imprimir a `MONGODB_URI` (com senha) no console | fix | P | ⬜ A fazer |
| 6  | Adicionar `.env.example` e completar `.gitignore` | chore | P | ✅ Feito |
| 7  | **Trocar a senha do MongoDB Atlas** (o `.env` antigo continua no histórico do Git) | fix | P | ⬜ A fazer |
| 8  | Alinhar `API_REFERENCE.md` com as rotas reais (ex.: `/confirm` e `/queue/:email` não existem; campo é `guests`, não `people`) | docs | M | ⬜ A fazer |
| 9  | Proteger `PUT` e `DELETE` de reservas: hoje qualquer pessoa com o ID consegue editar/cancelar | fix | M | ⬜ A fazer |
| 10 | Não devolver o campo `password` na resposta do `PUT /api/reservations/:id` | fix | P | ⬜ A fazer |
| 11 | Remover CSS não usados (`style.css`, `reservaconfirmada.css`) ou passar a usá-los | refactor | P | ⬜ A fazer |
| 12 | GitHub Action que valida commits e roda o lint em cada PR | ci | M | ⬜ A fazer |

Status: ⬜ A fazer · 🟡 Em andamento · ✅ Feito · ❌ Fora da sprint

## Review

_Preencher em 27/12/2026._

## Retrospectiva

| 👍 Foi bem | 👎 Pode melhorar | 🎯 Ação para a próxima sprint |
|-----------|------------------|-------------------------------|
|           |                  |                               |
