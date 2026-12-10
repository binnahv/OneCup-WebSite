# Fluxo de Trabalho

Como uma tarefa sai do backlog e chega na `main`.

## 1. Branches

A `main` é sempre estável. Todo trabalho acontece numa branch própria, criada a partir da `main` atualizada:

```
<tipo>/<descricao-curta-com-hifens>
```

| Exemplo                              | Uso                        |
|--------------------------------------|----------------------------|
| `feat/posicao-na-fila`               | Nova funcionalidade        |
| `fix/reserva-data-passada`           | Correção de bug            |
| `docs/atualiza-api-reference`        | Documentação               |
| `chore/padroes-do-projeto`           | Manutenção / configuração  |

```powershell
git switch main
git pull
git switch -c feat/posicao-na-fila
```

## 2. Do backlog ao PR

1. A tarefa existe como **issue** no GitHub (use os templates de bug ou feature).
2. A issue entra na **sprint** atual (ver [`docs/sprints/`](sprints/)).
3. Crie a branch, faça commits pequenos seguindo o [padrão de commits](CONVENTIONAL_COMMITS.md).
4. Abra um **Pull Request** para a `main` — o template já traz o checklist.
5. No PR, referencie a issue: `Closes #12`.
6. Depois de revisado, faça **Squash and merge** com título no padrão Conventional Commits.
7. Atualize o [`CHANGELOG.md`](../CHANGELOG.md) na seção `[Unreleased]`.

## 3. Definition of Done (DoD)

Uma tarefa só está **pronta** quando:

- [ ] Funciona localmente (`npm run dev`) sem erros no console
- [ ] Commits seguem o padrão Conventional Commits
- [ ] Documentação atualizada (README / API_REFERENCE) se o comportamento mudou
- [ ] CHANGELOG atualizado
- [ ] Nenhum segredo (`.env`, senhas, tokens) no código ou no histórico do PR
- [ ] PR revisado e com a issue vinculada

## 4. Versionamento

O projeto usa [Semantic Versioning](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`), que conversa direto com os commits:

| Commit                 | Versão sobe  | Exemplo        |
|------------------------|--------------|----------------|
| `fix:`                 | PATCH        | 1.0.0 → 1.0.1  |
| `feat:`                | MINOR        | 1.0.1 → 1.1.0  |
| `BREAKING CHANGE` / `!`| MAJOR        | 1.1.0 → 2.0.0  |

Ao fechar uma versão, crie a tag:

```powershell
git tag -a v1.1.0 -m "v1.1.0"
git push origin v1.1.0
```
