# Setup — Windows (PowerShell) and macOS

This handoff began as planning docs; S00-01 adds only toolchain harnesses, not a product application. Commands below initialize Git and verify installed prerequisites, not run Azync. Use a new empty folder; if existing repo, inspect and merge files without overwriting. Unzip so AGENTS.md is directly in repo root. Keep hidden `.github` and `.gitignore`.

## 1. Prerequisites
Install Git https://git-scm.com/downloads, optional GitHub CLI https://cli.github.com/, Docker Desktop https://docs.docker.com/desktop/ (Windows WSL2 or macOS correct architecture; review license), Node.js supported 24 LTS candidate https://nodejs.org/, pnpm https://pnpm.io/installation (exact version chosen in S00-01), Flutter SDK https://docs.flutter.dev/install and Android Studio/SDK https://docs.flutter.dev/platform-integration/android/setup. Android emulator or real test device; accept Android licenses. iOS/Xcode deferred. Do not install random global packages or pin `latest` into CI. Confirm local environment before agent changes.

```sh
git --version
node --version
pnpm --version
docker version
docker compose version
flutter --version
flutter doctor -v
flutter doctor --android-licenses
flutter devices
```

Install missing prerequisites using official instructions. Docker engine must be running. On Windows use PowerShell or consistent WSL2 environment; do not share Windows/WSL node_modules. Native Flutter Android tools stay on host. On Mac M4 choose ARM64 tooling; production architecture TBD. No VPS needed initially.

## 2. Create repository
On GitHub create a **private**, empty repository `azync` (no auto README, license or gitignore). Review private-repo ruleset availability and agent authorization. From the extracted folder:

```sh
git init -b main
git status --short
git add .
git diff --cached --stat
git diff --cached --name-only
git commit -m "docs: initialize Azync engineering handoff"
git remote add origin https://github.com/YOUR_USERNAME/azync.git
git push -u origin main
```

Replace YOUR_USERNAME; configure Git user.name/email and authenticate with browser/Git Credential Manager or `gh auth login` if using CLI. Inspect staged contents, no keys. If repository exists, don't run `git init` or blindly replace remote. Never force push. On macOS do the same in Terminal. Optional `gh repo view` to verify.

## 3. GitHub settings and Project
Create GitHub Project `Azync Development`; add Status (Backlog, Ready, In Progress, Review, Blocked, Done), Sprint, Gate IDs, Assignee, Priority. Use backlog.json or task cards as source. Create one issue per task, not all product code in one issue. Import CSV manually or via authorized script only after reviewing repository. Use issue labels `sprint-00`, `poc`, `foundation`, `security`, `blocked`, `release-gate`.

Protect main from direct push, deletion/force push; PR and required CI checks when available. A solo author cannot approve their own PR with a required independent reviewer: use owner-controlled merge and checks, independent reviewer only if available. Verify plan support (public/private restrictions differ); if unavailable, keep agents local or use scoped write credentials, owner manually pushes/merges, never put production secrets in CI. Required checks only after S00-03 creates successful stable check names. Default workflow permissions read-only. Disable agent auto-merge and unrestricted terminal/network. No production deploy keys. See https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches .

## 4. First agent
Codex: open repository root in Codex app/IDE or run `codex` in the folder if CLI already installed and authenticated. https://developers.openai.com/codex/ . Antigravity: open same repository root as workspace; verify loaded AGENTS.md rules, set workspace sandbox and review-required command policy. https://antigravity.google/docs/rules/ . Use prompts in docs/engineering/AGENT_PROMPTS.md. Start with Codex on S00-01, Antigravity read-only review. Before starting, owner runs:

```sh
git switch -c chore/s00-01-foundation
```

Review actual diffs and tests before allowing push. Agent may not self-approve. Don't assign multiple agents the same files.

## 5. Two agents after foundation
Only after S00-01 and CI baseline are reviewed, use separate worktrees from clean main (fetch/update with owner review):

```sh
git switch main
git pull --ff-only
git worktree add -b poc/s00-08-agent ../azync-codex main
git worktree add -b poc/s00-10-pdf ../azync-antigravity main
```

Example only: these tasks are not ready until their prerequisites are accepted. Open one workspace per agent. Separate environment, ports, Compose project names, test DB and generated files; agent cannot read another worktree unless needed/authorized. Do not run `docker compose down -v` on shared/prod project. S00-02 defines isolation commands. Use `git worktree list`. Remove a worktree only after PR merge and clean state.

## 6. Secrets and provider setup — later
No keys required for initial foundation. Owner creates scoped development/synthetic keys only when corresponding live PoC is approved, stores them outside source in ignored local environment or protected CI. No real personal data. Nghimmo synthetic-only. Firebase test project and email fake first. Exact budgets, source rights and production processors open. Do not purchase VPS until P09 benchmarks/cost and owner approval.

## 7. Done with setup when
Git initial docs commit exists, private remote verified, agents read AGENTS.md, S00-01 assigned, prerequisites reported. Later after first PR: CI executes real checks, owner reviews. Do not interpret setup as completed Sprint00.
