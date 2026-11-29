# Git Workflow & Conventional Commits

HEMA follows standard **Conventional Commits** and branch hygiene to keep history clean and transparent.

---

## 🌿 Commit Types

- `feat`: A new feature or user-facing capability
- `fix`: A bug fix or patch
- `docs`: Documentation changes
- `style`: Formatting, CSS tokens, visual design tweaks
- `refactor`: Code refactoring without behavioral changes
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance, dependencies, build configurations

---

## 🚀 Branch Naming Convention

- `feat/feature-name`
- `fix/issue-description`
- `docs/guide-name`
- `refactor/component-name`

---

## 🔒 Pull Request Checklist

1. Run `npm run lint` and verify 0 lint errors.
2. Run `npm run build` and verify 0 build errors.
3. Keep pull requests focused on a single responsibility.

---

## 📝 Beginner Git Cheatsheet

New to contributing? These are the commands you will use most often. Run them from your terminal in the folder where you cloned the project.

| Step | Command | What it does |
| :--- | :--- | :--- |
| 1. Clone your fork | `git clone <url>` | Downloads your fork of the repository to your computer. |
| 2. Create a branch | `git checkout -b <branch-name>` | Starts a new branch for your change, for example `docs/git-cheatsheet`. |
| 3. Check your files | `git status` | Shows which files you changed and which are staged. |
| 4. Stage your changes | `git add .` | Stages every change in the current folder for the next commit. |
| 5. Write a commit | `git commit -m "docs: description"` | Saves your staged changes with a short Conventional Commit message. |
| 6. Push to your fork | `git push origin <branch-name>` | Uploads the branch so you can open a pull request from it. |

A typical session looks like this:

```bash
git clone https://github.com/YOUR_USERNAME/Hema.git
cd Hema
git checkout -b docs/git-cheatsheet
# edit a file, then:
git status
git add .
git commit -m "docs: add beginner git cheatsheet"
git push origin docs/git-cheatsheet
```

After pushing, open a pull request from your branch to `TheVicky1/Hema:main` and link the issue you worked on. Use the [commit types](#-commit-types) and [branch naming convention](#-branch-naming-convention) above so your branch and message match the rest of the project.

> **Tip:** If you already cloned your fork earlier, skip step 1 and run `git fetch origin` followed by `git checkout -b <branch-name>` instead.

