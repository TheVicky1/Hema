# Contributing to HEMA on Windows

This guide helps first-time contributors set up HEMA using Windows PowerShell or Git Bash.

## 1. Install the prerequisites

Install [Git for Windows](https://git-scm.com/download/win) and Node.js. Use Node.js 22.12 or later in the 22.x series for local development. HEMA's CI uses Node.js 20.x on Ubuntu. If you use 20.x locally to match CI, use 20.19 or later.

Choose [fnm](https://github.com/Schniz/fnm) or [nvm-windows](https://github.com/coreybutler/nvm-windows), not both. If you choose nvm-windows, follow its setup instructions instead of the `fnm` commands below.

For `fnm`, add the following line to your PowerShell profile (`$PROFILE`):

```powershell
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
```

For Git Bash, add this line to `~/.bashrc`:

```bash
eval "$(fnm env --use-on-cd --shell bash)"
```

To initialize `fnm` in the terminal you already have open, run the setup line for your shell there. In Git Bash you can also run `source ~/.bashrc` after saving the file.

Then run these commands in either shell:

```text
fnm install 22
fnm use 22
node --version
git --version
```

To match CI, substitute `20` for `22` in both `fnm` commands and verify that `node --version` reports at least 20.19.0. Check npm with `npm.cmd --version` in PowerShell or `npm --version` in Git Bash.

## 2. Clone your fork

Fork HEMA on GitHub and replace YOUR_USERNAME with your GitHub username:

```powershell
git clone https://github.com/YOUR_USERNAME/Hema.git
cd Hema
git checkout -b docs/windows-contributing-guide
```

## 3. Resolve PowerShell execution policy errors

This section applies only to PowerShell. In Git Bash, run `npm` directly; PowerShell's execution policy does not apply.

If PowerShell blocks `npm.ps1`, use the Windows command shim instead:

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

This section applies only to PowerShell. In Git Bash, `&&` already works and you can use `npm` directly.

In PowerShell, check your version with `$PSVersionTable.PSVersion`. PowerShell 7 supports conditional chaining:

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

From the repository root, run the commands below in PowerShell. In Git Bash, use `npm ci` and `npm run dev` instead.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173 (or the URL printed by Vite). Stop the server with Ctrl+C.

## 7. Validate your contribution

Run these commands separately and resolve failures before submitting. In Git Bash, replace `npm.cmd` below with `npm`:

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
