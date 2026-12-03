# S00-09 Delegation Prompt (`agy` — Gemini 4 Hydrogen Medium)

Implement **S00-09 (`Browser sandbox and network boundary`)** on branch `feat/s00-09-browser-sandbox` (branched straight from `main` `e44d588ef102afd8b358834180f408b0671e667a`).
Owner coordination `B-11` is **CLOSED / APPROVED** (`2026-12-03T01:10+07:00`). Keep `paidProviderCalls: 0` (local authorized synthetic HTTP fixtures and Docker containers only; **ZERO live third-party security testing**; zero edits to `apps/mobile` or Step 07 architecture; do NOT import/assume `S00-04` branches; keep `poc-results/S00-01/bluestacks-check.png` and `Azync_Final_Handoff/` untouched).

## Mandatory Pre-Read
1. `AGENTS.md`, `docs/sprints/sprint-00/tasks/S00-09.md`, `docs/architecture/BASELINE.md`, `docs/security/SECURITY.md`, `docs/operations/INFRA.md`, `docs/testing/QUALITY.md`, `docs/poc/EVIDENCE.md`, `docs/poc/GATES.md`.
2. Existing code: `pnpm-workspace.yaml`, `package.json`, `tsconfig.base.json`, `eslint.config.mjs`, `infra/docker/{compose.base.yml,compose.dev.yml,compose.test.yml}`, `infra/scripts/compose-ctl.mjs`, `scripts/check-affected.mjs`, `tools/clean-dist.mjs`, `poc-results/S00-03/{report.md,metrics.json,results-P09.6.json}`.

## Target Gates
- `P08.11`: SSRF / browser and renderer isolation (actual destination/IPv4+IPv6 DNS resolution, redirects, subresources, service workers blocked, non-root + Chromium sandbox enabled + seccomp, no privileged/Docker socket/host secrets, isolated profiles/resources, fail-closed disable unsafe browser)
- `P09.4`: Private networks and browser/renderer egress (separate data, discovery, and PDF `internal: true` deny-outbound networks enforced via real Docker containers/Compose)

## Exact Dependencies & Workspace Wiring
1. Update `pnpm-workspace.yaml` adding `- packages/browser-sandbox`.
2. Create `packages/browser-sandbox` (`@azync/browser-sandbox`, `"type": "module"`):
   - Dependencies: `"playwright-core": "1.65.2"` (0 transitive npm dependencies!)
   - DevDependencies: `"@types/node": "24.19.4"`, `"typescript": "6.0.3"`, `"vitest": "5.1.2"`
   - Scripts: `"check": "tsc --noEmit"`, `"build": "node ../../tools/clean-dist.mjs && tsc -p tsconfig.build.json"`, `"test:unit": "vitest run src"`
3. Update root `package.json`:
   - Add `"@azync/browser-sandbox": "workspace:*"` to `devDependencies`.
   - Ensure `check:ts`, `test:unit`, `build:ts`, `test:security`, `test:integration` build `@azync/database` and `@azync/browser-sandbox` before downstream `check` / `vitest`.
4. Update `eslint.config.mjs`, `tools/clean-dist.mjs`, and `scripts/check-affected.mjs` to include `packages/browser-sandbox` (`infra/docker/` & `infra/network/` mapped to `tests/integration`, `tests/security`, `packages/browser-sandbox`).
5. Run `pnpm install` to update `pnpm-lock.yaml`.

## Implementation Requirements

### 1. Network Policy, Seccomp Profile & Isolated Docker Sandbox (`infra/network/`, `infra/docker/`)
- **`infra/network/egress-policy.json`:** Machine-readable canonical policy listing denied IPv4/IPv6 CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`, `0.0.0.0/8`, `224.0.0.0/4`, `240.0.0.0/4`, `::1/128`, `::/128`, `fc00::/7`, `fe80::/10`, `ff00::/8`, `fd00:ec2::254/128`), denied host suffixes (`.local`, `.internal`, `.localhost`, `metadata.google.internal`), and allowed protocols (`http:`, `https:` for discovery; NONE for PDF renderer).
- **`infra/network/seccomp-browser.json`:** Explicit Docker seccomp JSON profile based on least-privilege container syscalls (permitting unprivileged Chromium sandbox syscalls such as `clone`, `unshare`, `setns`, `chroot`, `seccomp`, `prctl`, while denying dangerous host/kernel syscalls such as `kexec_load`, `init_module`, `finit_module`, `reboot`, `swapon`, `swapoff`, `mount`, `umount2`, `ptrace` outside sandbox needs — keep defaultAction `SCMP_ACT_ERRNO`).
- **`infra/docker/browser-sandbox.Dockerfile`:** Pinned `node:24.18.0-bookworm-slim` + Debian `chromium` (no `--no-sandbox` needed!) + `ca-certificates`, creating non-root `sandboxuser` (`uid: 10001`), NO secrets/env keys baked in, `USER sandboxuser`, copies compiled `@azync/browser-sandbox` probe/runner or executes container verification scripts cleanly.
- **`infra/docker/compose.sandbox.yml`:** Parameterized isolated Compose stack (`name` / ports / networks isolated per worktree!) defining:
  - `postgres` (optional synthetic target on `azync_data` with `internal: true`)
  - `discovery-sandbox` (attached ONLY to `azync_discovery` — NO access to `azync_data`!)
  - `pdf-renderer-sandbox` (attached ONLY to `azync_renderer` with `internal: true` — 100% outbound network denied!)
  - Both browser containers enforce: `user: "10001:10001"`, `cap_drop: ["ALL"]`, `security_opt: ["no-new-privileges:true", "seccomp=../network/seccomp-browser.json"]`, `read_only: true`, `tmpfs` `/tmp` + `/run/browser-profiles` (`size=256m,mode=1777`), `pids_limit: 128`, `mem_limit: 1g`, `cpus: "1.0"`, NO `/var/run/docker.sock` mount, NO `privileged: true`, NO DB/provider secrets in `environment`.

### 2. `@azync/browser-sandbox` (`packages/browser-sandbox/src/`)
- **`policy.ts`:**
  - Strict IPv4 & IPv6 parser and CIDR matcher handling **IPv4-mapped IPv6 (`::ffff:127.0.0.1`, `::ffff:169.254.169.254`, `::ffff:0a00:0001`, hex/compressed IPv6)**, octal/hex/decimal/short IPv4 forms normalized via Node URL + custom IP parser!
  - `validateTargetDestination(rawUrl, options)` performing:
    1. Scheme check (`https:` / `http:` only; reject `file:`, `ftp:`, `data:` for discovery, `ws:`, `gopher:`, etc.!).
    2. Credential rejection (`user:pass@host` rejected!).
    3. Hostname check (reject `localhost`, `*.localhost`, `*.local`, `*.internal`, `metadata.google.internal`, `169.254.169.254`, `[::1]`, etc. — UNLESS explicit `authorizedFixtureAllowlist` matches an exact test-fixture host/port for local unit/integration fixture testing, NEVER enabled for arbitrary private hosts in production mode!).
    4. **Actual DNS resolution (`lookupAll(hostname)`):** resolves ALL A and AAAA records and checks EVERY resolved IP against the forbidden CIDR list BEFORE opening any socket (preventing DNS-rebinding / numeric / alias SSRF bypasses!).
  - **`validateLaunchPolicy(config)` (`if fails disable unsafe browser`):** Throws explicit `SandboxPolicyError('UNSAFE_BROWSER_DISABLED', ...)` if `chromiumArgs` includes `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-web-security`, if `allowUnsafeFallback === true`, if `privileged === true`, if `runAsRoot === true`, if `dockerSocketMounted === true`, if `serviceWorkers !== 'block'`, or if `mode === 'pdf-renderer'` attempts `allowOutbound === true`!
- **`adapter.ts`:**
  - `GuardedDiscoveryFetcher`: fetches through validated destinations, disables automatic redirects (`redirect: 'manual'`), re-validates every `301/302/303/307/308` `Location` target via `validateTargetDestination` (capped at `maxRedirects: 3`, rejecting forbidden redirect destinations BEFORE connecting!), enforces bounded response bytes and timeouts.
  - `IsolatedBrowserRunner` (using `playwright-core@1.65.2`):
    - Enforces `validateLaunchPolicy` (chromium sandbox ALWAYS enabled; `--no-sandbox` NEVER passed!).
    - Allocates a fresh disposable profile dir (`mkdtempSync`), enforces bounded concurrency semaphore (`maxConcurrentSessions`) & hard timeout, and removes the profile dir in `finally`.
    - Sets `serviceWorkers: 'block'` on `browser.newContext(...)`.
    - Installs `context.route('**/*', ...)` validating EVERY top-level request, **redirect**, and **subresource** (`image`, `script`, `stylesheet`, `xhr`, `fetch`, `document` iframe) via `validateTargetDestination` (plus optional `mode === 'pdf-renderer'` blocking ALL network requests `http:`/`https:` so renderer denies outbound even at Playwright layer!).

### 3. Tests, Verification Harness & Docker Integration (`tests/unit/`, `tests/security/`, `tests/integration/`)
- **`tests/unit/s00-09-browser-sandbox.spec.ts`:**
  - Tests IPv4/IPv6/IPv4-mapped IPv6/octal/DNS-rebinding CIDR blocks, redirect SSRF chains, `file://` & credential URL rejection, `validateLaunchPolicy` failing closed (`UNSAFE_BROWSER_DISABLED` on `--no-sandbox`, `privileged`, root, service worker allow, PDF outbound allow), ephemeral profile cleanup, bounded concurrency enforcement, and `check-affected.mjs` edge assertions for `packages/browser-sandbox` & `infra/`.
- **`tests/security/browser-ssrf-boundary.spec.ts`:**
  - Spins up local loopback authorized HTTP fixture servers ONLY (never external hosts!) testing:
    - Guarded fetch + redirect trap: allowed local fixture endpoint returning `302 Location: http://169.254.169.254/latest/meta-data/` or `http://[::1]:8080/` or `http://127.0.0.1:5432/` (with local fixture allowlist covering ONLY the benign fixture server's exact host:port, NOT the private trap target!) MUST abort with `FORBIDDEN_DESTINATION` and record ZERO hits on the forbidden trap listener!
    - Subresource & service worker trap inside rendered HTML page (`<img src="http://169.254.169.254/...">`, `fetch('http://10.0.0.1/')`, `navigator.serviceWorker.register(...)`): when run in `IsolatedBrowserRunner` against real Chromium (or Playwright/Chromium inside Docker container!), subresources & service workers are blocked (`0` trap hits).
- **`tests/integration/s00-09-browser-sandbox.spec.ts` (Real Docker Container + Compose Network Proof for `P08.11` & `P09.4`):**
  - Builds `infra/docker/browser-sandbox.Dockerfile` (tagged locally as `azync-browser-sandbox:s00-09`) and runs isolated verification containers with `compose.sandbox.yml` (worktree-isolated project name, guaranteed `docker compose down -v` teardown in `afterAll`!):
    1. Inspects running `discovery-sandbox` and `pdf-renderer-sandbox` container security posture (`id -u` == `10001` non-root, `/proc/self/status` `Seccomp: 2` and `NoNewPrivs: 1` and `CapEff: 0000000000000000`, `/var/run/docker.sock` absent, `env` contains zero DB/provider secrets).
    2. Proves network isolation (`P09.4`):
       - `discovery-sandbox` on `azync_discovery` CANNOT connect to `postgres` on `azync_data` (`ENOTFOUND` / `ETIMEDOUT` / `ECONNREFUSED` — DNS/L3 isolation verified).
       - `pdf-renderer-sandbox` on `azync_renderer` (`internal: true`) has **ZERO outbound connectivity** (cannot reach any external or non-renderer fixture address!).
    3. Launches **real Chromium inside the non-root seccomp container via `playwright-core`** **WITHOUT `--no-sandbox`** (verifying Chromium starts with OS sandbox active under `seccomp-browser.json`), renders an authorized HTML fixture + verifies PDF render (`page.pdf()` works in `pdf-renderer-sandbox` with outbound denied!) AND verifies `discovery-sandbox` blocks redirect/subresource/service-worker SSRF attempts against private/metadata/loopback destinations!
    *(Note: check carefully whether Debian `chromium` in `browser-sandbox.Dockerfile` needs `seccomp-browser.json` allowing `clone`/`unshare` for userns sandbox, and verify it passes cleanly WITH Chromium sandbox enabled — NEVER pass `--no-sandbox`!)*

### 4. PoC Evidence & Status Docs (Do NOT commit, push, or self-accept!)
- Create `poc-results/S00-09/{environment.json,metrics.json,report.md,pr-summary.md,agy-review.md,results-P08.11.json,results-P09.4.json,logs/*}` (`execution: "COMPLETE"`, `decision: "PENDING"`, `"ownerApproval": null`, `paidProviderCalls: 0`, proposing `O-02` follow-up for `playwright-core@1.65.2` + `node:24.18.0-bookworm-slim`/Debian `chromium` container).
- Update `docs/poc/gate-register.json` (`P08.11`, `P09.4` -> `COMPLETE` / `PENDING`), `docs/sprints/sprint-00/{tasks/S00-09.md,backlog.json,backlog.csv}` (`REVIEW`), and `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`.
- Run verification commands ONE AT A TIME (never chain with `&&` or `|`): `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm test:integration`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`. Record every exact result in `poc-results/S00-09/agy-review.md` (`SELF_REVIEW`). Do NOT commit or push git changes.
