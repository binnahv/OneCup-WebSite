// Regras de mensagens de commit (Conventional Commits).
// Guia completo em docs/CONVENTIONAL_COMMITS.md
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'],
    ],
    'scope-enum': [
      1,
      'always',
      ['reservas', 'fila', 'api', 'ui', 'db', 'auth', 'deps', 'docs', 'config'],
    ],
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
  },
};
