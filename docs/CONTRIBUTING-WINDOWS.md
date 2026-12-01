# Contributing to HEMA on Windows

This guide helps first-time contributors set up HEMA using Windows PowerShell or Git Bash.

## 1. Install the prerequisites

Install [Git for Windows](https://git-scm.com/download/win) and a supported Node.js LTS release. Vite 7 requires Node.js 20.19+ or 22.12+ on those release lines; prefer Node.js 22 LTS or a newer supported LTS release.

You can use [fnm](https://github.com/Schniz/fnm) or [nvm-windows](https://github.com/coreybutler/nvm-windows). Choose one, not both. After installing fnm and following its PowerShell shell-setup instructions, run:

```powershell
fnm install 22
fnm use 22
node --version
npm.cmd --version
git --version
```

## 2. Clone your fork

Fork HEMA on GitHub and replace YOUR_USERNAME with your GitHub username:

```powershell
git clone https://github.com/YOUR_USERNAME/Hema.git
cd Hema
git checkout -b docs/windows-contributing-guide
```

## 3. Resolve PowerShell execution policy errors

If PowerShell blocks npm.ps1, use the Windows command shim instead:

```powershell
npm.cmd ci
npm.cmd run dev
```

On a personal computer where you are authorized to change execution policies, you may instead review the existing settings and enable RemoteSigned for your user:

```powershell
Get-ExecutionPolicy -List
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Review the confirmation prompt. Do not override organization-managed policies. The npm.cmd alternative does not require changing execution policy.

## 4. PowerShell 5.1 versus PowerShell 7

Check your version with `$PSVersionTable.PSVersion`. PowerShell 7 supports conditional chaining:

```powershell
npm.cmd ci && npm.cmd run dev
```

Windows PowerShell 5.1 does not support this operator. Run commands separately, checking the first succeeds before continuing. A semicolon separates commands but does not guarantee success of the first command.

## 5. Understand Git line endings

Windows commonly uses CRLF, while Linux commonly uses LF. A warning that LF will be replaced by CRLF usually describes Git's conversion behavior rather than a build error.

Inspect your current configuration:

```powershell
git config --show-origin --get core.autocrlf
```

If appropriate for your Windows checkout, enable conversion for this repository only:

```powershell
git config --local core.autocrlf true
```

This generally converts text to LF on commit and CRLF on checkout, subject to repository attributes. Preserve existing conventions and avoid unrelated line-ending changes.

## 6. Install and run HEMA

From the repository root:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173 (or the URL printed by Vite). Stop the server with Ctrl+C.

## 7. Validate your contribution

Run these commands separately and resolve failures before submitting:

```powershell
node scratch/secret-scan.mjs
node scratch/check-links.mjs
npm.cmd run lint
npm.cmd run build
git diff --check
git status
```

Review the changed files, commit only relevant changes, and push your branch to your fork. Open a pull request targeting the upstream main branch and complete the PR template.

See the [Contributing Guide](CONTRIBUTING.md) for the full workflow.

Happy contributing!
