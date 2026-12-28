# Setup — Windows (PowerShell) and Linux

This handoff began as planning docs; S00-01 adds only toolchain harnesses, not a product application. Commands below initialize Git and verify installed prerequisites, not run Azync. Use a new empty folder; if existing repo, inspect and merge files without overwriting. Unzip so AGENTS.md is directly in repo root. Keep hidden `.github` and `.gitignore`.

## 1. Prerequisites
Install Git https://git-scm.com/downloads, optional GitHub CLI https://cli.github.com/, Docker Desktop https://docs.docker.com/desktop/ (Windows WSL2 or Linux; review license), Node.js supported 24 LTS candidate https://nodejs.org/, pnpm https://pnpm.io/installation (exact version chosen in S00-01), Flutter SDK https://docs.flutter.dev/install and Android Studio/SDK https://docs.flutter.dev/platform-integration/android/setup. Android emulator or real test device; accept Android licenses. iOS/Xcode deferred; macOS was permanently removed from the active development/CI target matrix on 2026-12-01. Do not install random global packages or pin `latest` into CI. Confirm local environment before agent changes.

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

Install missing prerequisites using official instructions. Docker engine must be running. On Windows use PowerShell or consistent WSL2 environment; do not share Windows/WSL node_modules. Native Flutter Android tools stay on host. Active development/CI targets are Windows x64 and Linux AMD64 (**MuMu Player 12** is the selected Windows Android development/test device as of `2026-12-28`, superseding BlueStacks 5 / MEmu / LDPlayer 9; macOS was permanently removed on 2026-12-01). No VPS needed initially.

### Selected Windows Android device: MuMu Player 12

**MuMu Player 12** (`MuMuPlayer 6.8.24.0` installed at `D:\MuMuPlayerGlobal`, Android 15 / API 35, `x86_64`) is the active owner-selected Windows Android development and test device (`2026-12-28`), superseding BlueStacks 5 and MEmu Player for active Windows development. On this host, MuMu Player `6.8.24.0` coexists with `HypervisorPresent=True` / WSL 2 / Docker Desktop (`29.9.3`) and passed `pnpm mobile:bs:ensure -- --device 127.0.0.1:16384`, `pnpm mobile:bs:smoke -- --device 127.0.0.1:16384` (`0` crashes), and `pnpm mobile:bs:test -- --device 127.0.0.1:16384` (`1/1`) on 2026-12-28. Note that `API 35` satisfies the `API 33+` SDK target, while non-mocked `POST_NOTIFICATIONS` OS permission dialog & manual TalkBack verification still remain pre-`REL-01` (because `integration_test/app_test.dart` currently injects `_DeniedPermissionBridge`). It remains a local Windows development/test device and is not a CI or release requirement.

Keep Windows Firewall enabled for the active network profile with inbound traffic blocked by default (on this host, active Wi-Fi `Public` Windows Firewall stays **on** even if `Private` is off), and verify MuMu's TCP ADB listeners (`16384` and `5555` / `7555`) are bound strictly to `127.0.0.1` in PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 16384,5555 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
adb connect 127.0.0.1:16384
adb -s 127.0.0.1:16384 shell getprop sys.boot_completed
```

1. **Single-emulator & `adb.exe` server rule:** Keep only **one** Android emulator running at a time (MuMu also binds `127.0.0.1:5555`, colliding with BlueStacks/LDPlayer if opened together). If another emulator's bundled `adb.exe` holds port `5037`, run `adb kill-server` -> `adb start-server` (confirming `D:\Android\Sdk\platform-tools\adb.exe` owns `5037`) then `adb connect 127.0.0.1:16384`.
2. **Use explicit loopback `127.0.0.1:16384` (avoid `emulator-5554` alias):** Just like BlueStacks, `flutter devices` lists both `127.0.0.1:16384` and `emulator-5554`; always pass `-d 127.0.0.1:16384` (or `--device 127.0.0.1:16384` / `AZYNC_ANDROID_DEVICE=127.0.0.1:16384`). When MuMu is already warm and listening on `127.0.0.1:5555`, bare `pnpm mobile:bs:ensure` also detects and reuses it.
3. **Standardized fast commands (`tools/bluestacks-dev.mjs`):**
   - `pnpm mobile:bs:ensure -- --device 127.0.0.1:16384` — verifies loopback-only listener and `sys.boot_completed=1` on MuMu Player 12 (or omit `--device` when MuMu is open on `127.0.0.1:5555`). Start `D:\MuMuPlayerGlobal\nx_main\MuMuNxMain.exe` manually first if closed so `tools/bluestacks-dev.mjs` does not fall back to launching `HD-Player.exe`.
   - `pnpm mobile:bs:test -- --device 127.0.0.1:16384` — runs `flutter test integration_test/app_test.dart -d 127.0.0.1:16384 --no-pub --reporter=expanded`.
   - `pnpm mobile:bs:smoke -- --device 127.0.0.1:16384` — builds `android-x64` debug APK, installs via `adb install -r`, verifies cold `am start -W`, `am force-stop`, relaunch, and `0` crash log lines.
   - `pnpm mobile:bs:run -- --device 127.0.0.1:16384` — launches interactive `flutter run` for hot reload.
   - `pnpm mobile:bs:stop` — stops BlueStacks (`HD-Player.exe`) only (never kills MuMu Player or MEmu Player processes).

#### Selected Windows Android device: BlueStacks 5

Historical `S00-12` / `S00-13` / `DEV-BLUESTACKS` reference (superseded on `2026-12-28` by [MuMu Player 12](#selected-windows-android-device-mumu-player-12) for active Windows development). BlueStacks 5 (Pie64 instance, Android 9 / API 28, `x86_64`) passed `integration_test/app_test.dart` (`1/1`) after a graceful restart on `2026-12-02` (`5.22.296.1002`). Keep its anchor intact for historical links.

Keep Windows Firewall enabled for the active network profile with inbound traffic blocked by default, and ensure port `5555` has no inbound LAN allow rule. On the checked host, the active Wi-Fi **Public** Windows Firewall remained **on** (enabled); a full firewall-off security test was not performed, and loopback binding is not guaranteed across future BlueStacks releases. Verify that TCP `5555` is bound only to `127.0.0.1` in PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 5555 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
```

See the official [BlueStacks 5 ADB guide](https://support.bluestacks.com/hc/en-us/articles/23925869130381-How-to-enable-Android-Debug-Bridge-on-BlueStacks-5) for UI details.

1. **One-time ADB toggle:** In BlueStacks 5, open **Settings > Advanced**, enable **Android Debug Bridge**, and click **Save changes**. On the checked build, this setting persisted across graceful restarts without needing to be re-enabled.
2. **Wait for boot completion:** Immediately after launching BlueStacks, `adb shell` may return `error: closed` or `offline` while Android boots (~20 seconds). Wait until boot completes, then verify connectivity using the explicit loopback ID:
   ```powershell
   adb -s 127.0.0.1:5555 shell echo ping
   adb -s 127.0.0.1:5555 shell getprop sys.boot_completed
   ```
   Expect `ping` and `1`. If `127.0.0.1:5555` is not listed, run `adb connect 127.0.0.1:5555` and recheck `flutter devices`.
3. **Use the explicit `127.0.0.1:5555` device ID:** `flutter devices` may list both `127.0.0.1:5555` and an `emulator-5554` alias for the same instance (and `emulator-5554` returned `error: closed` in initial checks). Always pass `-d 127.0.0.1:5555`.
4. **Flutter integration test and normal `flutter run` workflow:**
   - **Standardized fast commands (for fallback BlueStacks 5 `127.0.0.1:5555` / MEmu `127.0.0.1:21503`, or MuMu with `--device 127.0.0.1:16384`):** From repo root, use [tools/bluestacks-dev.mjs](tools/bluestacks-dev.mjs):
     - `pnpm mobile:bs:ensure` — uses `--device <host:port>` / `AZYNC_ANDROID_DEVICE` / `AZYNC_BLUESTACKS_DEVICE` if set (recommended `--device 127.0.0.1:16384` for MuMu Player 12); otherwise checks `127.0.0.1:5555` (warm MuMu or BlueStacks), probes warm loopback **MEmu Player (`127.0.0.1:21503`)** if `5555` is not listening, or starts `Pie64` if needed, verifying loopback-only TCP listener (fails closed if non-loopback) and `sys.boot_completed=1`.
     - `pnpm mobile:bs:test` — runs `flutter test integration_test/app_test.dart -d <device> --no-pub --reporter=expanded` (pass custom path or `--device 127.0.0.1:21503` after `--`, e.g. `pnpm mobile:bs:test -- integration_test/other_test.dart --stop`).
     - `pnpm mobile:bs:run` — runs interactive `flutter run -d <device> --no-pub` (keeps emulator open for hot reload `r`; press `d` to detach).
     - `pnpm mobile:bs:smoke` — builds an `android-x64` debug APK (`flutter build apk --debug --no-pub --target-platform=android-x64`), installs (`adb install -r`), verifies cold `am start -W`, `am force-stop`, relaunch (`mResumedActivity`), and `0` lines in `adb logcat -b crash -d`.
     - `pnpm mobile:bs:stop` — stops `HD-Player.exe` cleanly if running (never kills MEmu Player processes).
   - **Build cache & speed hygiene:** [apps/mobile/android/gradle.properties](apps/mobile/android/gradle.properties) enables `org.gradle.parallel=true`, `org.gradle.caching=true`, `org.gradle.daemon=true`, and `org.gradle.workers.max=4` so Gradle caches compiled Android tasks across iterations and fresh git worktrees. Keep `apps/mobile/build/` intact between mobile tasks (avoid `flutter clean` unless diagnosing broken build artifacts), keep the selected emulator open across consecutive test rounds (`pnpm mobile:bs:stop` stops `HD-Player.exe` only), and note that passing `--full-abi` disables the `android-x64` dev filter when testing multi-ABI release packaging. For additional host speed on Windows, exclude `D:\azync\apps\mobile\build`, `%USERPROFILE%\.gradle`, Android SDK, `D:\MuMuPlayerGlobal`, and `C:\ProgramData\BlueStacks_nxt` in Windows Security Virus & threat protection exclusions (keep Windows Firewall enabled).

#### Fallback Windows Android device: MEmu Player (`127.0.0.1:21503`)

MEmu Player (`9.5.9.0`, Android 9 / API 28, `x86_64`, e.g. `G011A`) remains supported as a fallback alongside MuMu Player 12 / BlueStacks 5 via loopback ADB on `127.0.0.1:21503`. Keep Windows Firewall enabled and verify `127.0.0.1:21503` is bound strictly to `127.0.0.1`:

```powershell
Get-NetTCPConnection -LocalPort 21503 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
adb -s 127.0.0.1:21503 shell getprop sys.boot_completed
```

When `127.0.0.1:5555` is not listening, [tools/bluestacks-dev.mjs](tools/bluestacks-dev.mjs) automatically detects and reuses the warm `127.0.0.1:21503` MEmu session (or you can pass `--device 127.0.0.1:21503` / `AZYNC_ANDROID_DEVICE=127.0.0.1:21503`).

Disable ADB or close BlueStacks when the development session ends. The exact host check and limits are in [DEV-BLUESTACKS host check](poc-results/DEV-BLUESTACKS/host-check.md); accepted `S00-01` LDPlayer 9 evidence remains historical.

#### Selected Windows Android device: LDPlayer 9

Historical `S00-01` reference only (superseded on 2026-12-02 by [BlueStacks 5](#selected-windows-android-device-bluestacks-5) for active Windows development). On 2026-12-01, LDPlayer `9.5.48.0` (Android 9 / API 28, x64) passed `integration_test/app_test.dart` (`1/1`) as a local Windows development/test device with Windows Firewall enabled (`0.0.0.0:5555` listener warning on that build). See [S00-01 LDPlayer evidence](poc-results/S00-01/logs/ldplayer-connectivity-redacted.txt) for the accepted historical run.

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

Replace YOUR_USERNAME; configure Git user.name/email and authenticate with browser/Git Credential Manager or `gh auth login` if using CLI. Inspect staged contents, no keys. If repository exists, don't run `git init` or blindly replace remote. Never force push. Optional `gh repo view` to verify.

## 3. GitHub settings and Project
Create GitHub Project `Azync Development`; add Status (Backlog, Ready, In Progress, Review, Blocked, Done), Sprint, Gate IDs, Assignee, Priority. Use backlog.json or task cards as source. Create one issue per task, not all product code in one issue. Import CSV manually or via authorized script only after reviewing repository. Use issue labels `sprint-00`, `poc`, `foundation`, `security`, `blocked`, `release-gate`.

Protect main from direct push, deletion/force push; PR and required CI checks when available. A solo author cannot approve their own PR with a required independent reviewer: use owner-controlled merge and checks, independent reviewer only if available. Verify plan support (public/private restrictions differ); if unavailable, keep agents local or use scoped write credentials, owner manually pushes/merges, never put production secrets in CI. Required checks only after S00-03 creates successful stable check names. Default workflow permissions read-only. Disable agent auto-merge and unrestricted terminal/network. No production deploy keys. See https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches .

## 4. First agent
Open the repository root in your chosen coding-agent platform. Verify loaded `AGENTS.md` rules, workspace sandbox, and command-approval policy, and follow [AGENT_WORKFLOW.md](docs/engineering/AGENT_WORKFLOW.md), [HANDOFF_PROTOCOL.md](docs/engineering/HANDOFF_PROTOCOL.md), and [AGENT_PROMPTS.md](docs/engineering/AGENT_PROMPTS.md). The receiving platform can vary; implementation runs through Antigravity CLI (`agy`) on Gemini 4 Hydrogen Medium. Install/authenticate the CLI using the [official guide](https://antigravity.google/docs/getting-started?tab=cli), then verify `agy --version` and `agy models` includes `gemini-4-hydrogen-medium` (on Windows, check in `cmd`). Do not put credentials in the repository. Before starting a task, owner creates its branch (for `S00-01`):

```sh
git switch -c chore/s00-01-foundation
```

For a new task, the receiving agent records the phase checklist and handoff, opens `agy --model gemini-4-hydrogen-medium` in a terminal in the task worktree, and may exit. When `agy` finishes, a receiving agent reviews `agy-review.md`, diff, evidence, and rerun tests, records findings in `agent-review.md`, and sends fixes back to `agy` until resolved. `agy` self-review is not independent review; neither agent accepts gates or pushes without authorization. Don't assign multiple implementers the same files.

## 5. Parallel worktrees after foundation (optional)
Only after S00-01 and CI baseline are reviewed and owner-accepted, if the owner chooses to run separate task worktrees from clean `main` (fetch/update with owner review):

```sh
git switch main
git pull --ff-only
git worktree add -b poc/s00-08-agent ../azync-s00-08 main
git worktree add -b poc/s00-10-pdf ../azync-s00-10 main
```

Example only: these tasks are not ready until their prerequisites are accepted, and the default operating model runs one active coding agent at a time sequentially. If separate worktrees are used, keep one workspace per task with separate environment, ports, Compose project names, test DB, and generated files; never share volumes or run `docker compose down -v` on a shared/prod project. S00-02 defines isolation commands. Use `git worktree list`. Remove a worktree only after PR merge and clean state.

## 6. Secrets and provider setup — later
No keys required for initial foundation. Owner creates scoped development/synthetic keys only when corresponding live PoC is approved, stores them outside source in ignored local environment or protected CI. No real personal data. Nghimmo synthetic-only. Firebase test project and email fake first. Exact budgets, source rights and production processors open. Do not purchase VPS until P09 benchmarks/cost and owner approval.

### Local AI runtime (`D:\local-ai\`) and MuMu host API bridge (Sprint 02–03 dev/demo)
For Sprint 02–03 local development and the `2027-01-18` assignment demo ([design spec](docs/superpowers/specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md)):
1. **Store binaries & weights on `D:` only (`D:\local-ai\`, never `C:`):** Place the official `llama.cpp` Windows CUDA `llama-server.exe` in `D:\local-ai\bin\` and `Qwen3-4B-Q4_K_M.gguf` (`~2.50 GB`) in `D:\local-ai\models\`. Never commit `.gguf` weights, binaries, or `.env` files to Git.
2. **Start single-slot local GPU server (`GTX 1650 4GB` VRAM, loopback-only):**
   ```powershell
   D:\local-ai\bin\llama-server.exe -m D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf --alias local-qwen3-4b --host 127.0.0.1 --port 8080 -ngl 99 -c 8192 -np 1 --cache-type-k q8_0 --cache-type-v q8_0 --jinja
   ```
   Set `AZYNC_AI_PROVIDER=local_llama_cpp` and `AZYNC_AI_BASE_URL=http://127.0.0.1:8080/v1` in ignored local `.env` (or switch `AZYNC_AI_PROVIDER` to `synthetic` [CI default], `nghimmo`, or `meta_muse`).
3. **Bridge MuMu Player 12 (`127.0.0.1:16384`) to local NestJS API (`127.0.0.1:3000`) without disabling Windows Firewall:**
   ```powershell
   adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000
   ```
   Then run `apps/mobile` with `--dart-define=AZYNC_API_BASE_URL=http://127.0.0.1:3000`.

## 7. Done with setup when
Git initial docs commit exists, private remote verified, agents read AGENTS.md, S00-01 assigned, prerequisites reported. Later after first PR: CI executes real checks, owner reviews. Do not interpret setup as completed Sprint00.
