# Contribution Guide

We welcome contributions to the OneCup Reservation System. To contribute, please follow these steps:

---

## 1. Fork the Repository

Click the **"Fork"** button at the top right of the repository page to create your own copy.

---

## 2. Clone Your Fork

Open a terminal and run:

    git clone https://github.com/your-username/OneCup-WebSite.git
    cd OneCup-WebSite

---

## 3. Create a New Branch

    git checkout -b feat/your-feature-name

Branch names follow `<type>/<short-description>` — see [Workflow](docs/WORKFLOW.md).

---

## 4. Make Your Changes

Implement your feature or fix the bug in your branch.

---

## 5. Commit and Push

    git add .
    git commit -m "feat(reservas): add date validation"
    git push origin feat/your-feature-name

Commit messages must follow [Conventional Commits](docs/CONVENTIONAL_COMMITS.md). A `commit-msg` hook (commitlint + husky) rejects messages outside the pattern; it is installed automatically by `npm install`.

---

## 6. Create a Pull Request

Go to the original repository and click **"New Pull Request"**. Describe what you’ve changed and why.

---

## Contribution Guidelines

- Follow the existing code style and structure.
- Follow the [commit convention](docs/CONVENTIONAL_COMMITS.md).
- Add your change to the `[Unreleased]` section of the [CHANGELOG](CHANGELOG.md).
- Include tests if applicable.
- Update documentation when your changes affect it.

---

Thanks for helping improve **OneCup**!
