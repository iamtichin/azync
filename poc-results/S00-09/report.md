# S00-09 PoC Report — Browser Sandbox and Network Boundary

- **Task:** `S00-09` (`Browser sandbox and network boundary`)
- **Branch:** `feat/s00-09-browser-sandbox` (branched from `main` `e44d588ef102afd8b358834180f408b0671e667a`)
- **Date:** `2026-12-03` (Asia/Saigon)
- **Model:** Gemini 4 Hydrogen (Medium)
- **Target Gates:** `P08.11` (`COMPLETE` / `ACCEPTED` on `2026-12-03T14:00+07:00`), `P09.4` (`COMPLETE` / `ACCEPTED` on `2026-12-03T14:00+07:00`, [owner-acceptance.md](owner-acceptance.md))
- **Paid Provider Calls:** `0`

## Summary of Implemented Scope
1. **Network Egress Policy, Seccomp Profile & Isolated Docker Sandbox (`infra/network/`, `infra/docker/`):**
   - `infra/network/egress-policy.json`: canonical denied IPv4/IPv6 CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`, `0.0.0.0/8`, `224.0.0.0/4`, `240.0.0.0/4`, `::1/128`, `::/128`, `fc00::/7`, `fe80::/10`, `ff00::/8`, `fd00:ec2::254/128`), denied host suffixes (`.local`, `.internal`, `.localhost`, `metadata.google.internal`), and mode-specific protocol policies (`http:`/`https:` for `discovery`; none for `pdf-renderer`).
   - `infra/network/seccomp-browser.json`: least-privilege Docker seccomp profile (`defaultAction: SCMP_ACT_ERRNO`) allowing unprivileged Chromium sandbox syscalls (`clone`, `unshare`, `setns`, `chroot`, `seccomp`, `prctl`) while denying dangerous host/kernel syscalls (`kexec_load`, `init_module`, `finit_module`, `reboot`, `swapon`, `swapoff`, `mount`, `umount2`, `ptrace`).
   - `infra/docker/browser-sandbox.Dockerfile`: pinned `node:24.18.0-bookworm-slim` + Debian `chromium` + `ca-certificates` + `fonts-noto-core` + `fonts-liberation`, non-root `sandboxuser` (`10001:10001`), zero secrets, compiled `@azync/browser-sandbox` and `playwright-core@1.65.2`.
   - `infra/docker/compose.sandbox.yml`: separate `azync_data` (`internal: true`), `azync_discovery`, and `azync_renderer` (`internal: true`) networks; both browser services enforce `user: "10001:10001"`, `cap_drop: [ALL]`, `no-new-privileges:true`, `seccomp=../network/seccomp-browser.json`, `read_only: true`, `tmpfs` `/tmp` + `/run/browser-profiles`, `pids_limit: 512`, `mem_limit: 1g`, `cpus: "1.0"`, `shm_size: 256m`, no Docker socket, no DB/provider secrets.
2. **`@azync/browser-sandbox` (`packages/browser-sandbox/src/`):**
   - `policy.ts`: strict IPv4/IPv6/IPv4-mapped IPv6 (`::ffff:127.0.0.1`, `::ffff:169.254.169.254`, `::ffff:0a00:0001`) and octal/hex/integer/short IPv4 parser + CIDR matcher; `validateTargetDestination` (protocol, credentials, hostname, DNS `lookupAll` A/AAAA validation before connecting); `validateLaunchPolicy` failing closed with `UNSAFE_BROWSER_DISABLED` on `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-web-security`, `allowUnsafeFallback`, `privileged`, `runAsRoot`, `dockerSocketMounted`, `serviceWorkers !== 'block'`, or `pdf-renderer` outbound allow.
   - `adapter.ts`: `GuardedDiscoveryFetcher` (pinned-IP `node:http`/`node:https` transport eliminating DNS-rebinding TOCTOU, manual redirects capped at `maxRedirects: 3`, re-validating every `Location` before connecting, streaming `maxBytes` & timeout enforcement) and `IsolatedBrowserRunner` (`playwright-core@1.65.2`, Chromium sandbox enabled, ephemeral `mkdtempSync` profile cleaned in `finally`, bounded concurrency semaphore, `serviceWorkers: 'block'` + `addInitScript` rejecting `navigator.serviceWorker.register`, `context.route('**/*', ...)` aborting `service-worker: script` requests with `SERVICE_WORKER_BLOCKED` and validating every request/subresource).
3. **Workspace & CI Wiring:**
   - Updated `pnpm-workspace.yaml`, `package.json`, `eslint.config.mjs`, `tools/clean-dist.mjs`, `scripts/check-affected.mjs`, and `pnpm-lock.yaml` (`playwright-core@1.65.2`, 0 transitive runtime deps).

## Local Verification Results
- `pnpm check`: **PASS** (exit `0` — ESLint, `tsc --noEmit` across all 4 TypeScript projects + `tests/tsconfig.json`, Flutter `3.47.7` version check & `flutter analyze`).
- `pnpm test:unit`: **PASS** (`24/24` — `@azync/browser-sandbox` `3/3`, `@azync/database` `2/2`, `apps/worker` `2/2`, `apps/api` `3/3`, `tests/unit` `14/14`, exit `0`).
- `pnpm test:smoke`: **PASS** (`4/4` compiled ESM tests, exit `0`).
- `pnpm test:security`: **PASS** (`8/8` — `browser-ssrf-boundary.spec.ts` `3/3`, `env-and-secrets.spec.ts` `5/5`, exit `0`).
- `pnpm test:integration`: **PASS** (`7/7` — `pg-testcontainers.spec.ts` `4/4`, `s00-09-browser-sandbox.spec.ts` `3/3`, exit `0`; see [verification summary](logs/verification-summary.txt)).
- `pnpm poc:validate`: **PASS** (exit `0`).
- `python tools/validate_handoff.py`: **PASS** (exit `0`).
- `git diff --check`: **PASS** (exit `0`).

## Limitations & Proposed O-02 Follow-up
- `pids_limit` in `compose.sandbox.yml` is set to `512` (with `shm_size: 256m`) because `128` caused `pthread_create: Resource temporarily unavailable (11)` for multi-process Chromium OS threads on a multi-core Docker Desktop VM.
- Proposes `O-02` follow-up owner approval for `playwright-core@1.65.2` and `node:24.18.0-bookworm-slim` + Debian `chromium` sandbox image.
