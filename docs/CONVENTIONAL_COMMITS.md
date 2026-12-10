# Padrão de Commits — Conventional Commits

Este projeto segue a especificação [Conventional Commits 1.0.0](https://www.conventionalcommits.org/pt-br/v1.0.0/).
As mensagens são validadas automaticamente pelo **commitlint** (hook `commit-msg` do **husky**): se a mensagem estiver fora do padrão, o commit é bloqueado.

## Formato

```
<tipo>(<escopo opcional>): <descrição>

[corpo opcional]

[rodapé opcional]
```

- **descrição**: curta (até ~72 caracteres), no imperativo e sem ponto final — "adiciona", "corrige", "remove".
- **corpo**: explica *o que* mudou e *por quê* (não *como*).
- **rodapé**: referência a issues (`Closes #12`) ou `BREAKING CHANGE:`.

## Tipos

| Tipo       | Quando usar                                             | Exemplo                                                   |
|------------|---------------------------------------------------------|-----------------------------------------------------------|
| `feat`     | Nova funcionalidade para o usuário                      | `feat(fila): mostra posição atual na fila`                |
| `fix`      | Correção de bug                                         | `fix(reservas): impede reserva com data no passado`       |
| `docs`     | Somente documentação                                    | `docs: atualiza referência da API`                        |
| `style`    | Formatação, espaços, ponto e vírgula (sem mudar lógica) | `style(ui): padroniza indentação dos HTML`                |
| `refactor` | Mudança de código que não é feat nem fix                | `refactor(api): extrai validação para middleware`         |
| `perf`     | Melhoria de desempenho                                  | `perf(db): adiciona índice no campo email`                |
| `test`     | Adiciona ou ajusta testes                               | `test(reservas): cobre criação de reserva duplicada`      |
| `build`    | Build, dependências, `package.json`                     | `build(deps): remove pacotes de SQL não usados`           |
| `ci`       | Pipelines (GitHub Actions)                              | `ci: valida commits no pull request`                      |
| `chore`    | Tarefas de manutenção que não entram nos outros         | `chore: adiciona .env.example`                            |
| `revert`   | Desfaz um commit anterior                               | `revert: feat(fila): mostra posição atual na fila`        |

## Escopos do projeto

`reservas` · `fila` · `api` · `ui` · `db` · `auth` · `deps` · `docs` · `config`

O escopo é opcional. Um escopo fora da lista gera apenas um **aviso**, não bloqueia.

## Breaking changes

Use `!` depois do tipo/escopo e explique no rodapé:

```
feat(api)!: renomeia campo people para guests

BREAKING CHANGE: o corpo de POST /api/reservations agora usa "guests".
```

## Exemplos bons x ruins

| ❌ Evite                         | ✅ Prefira                                           |
|---------------------------------|-----------------------------------------------------|
| `modified: README.md`           | `docs: adiciona regras de negócio ao README`        |
| `ajustes`                       | `fix(ui): corrige alinhamento do formulário de reserva` |
| `Delete .env`                   | `chore(config): remove .env do repositório`         |
| `várias coisas`                 | Separar em commits menores, um assunto por commit   |

## Dicas

- **Um commit = um assunto.** Se precisar de "e" na descrição, provavelmente são dois commits.
- Ative o template de mensagem (só uma vez por máquina):

  ```powershell
  git config commit.template .gitmessage
  ```

- Para validar os commits da sua branch antes de abrir o PR:

  ```powershell
  npm run commitlint
  ```
