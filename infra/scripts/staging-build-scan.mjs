import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

function run(cmd, args, options = {}) {
  const res = spawnSync(cmd, args, {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: options.stdio ?? 'pipe',
    ...options,
  });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? '',
    command: `${cmd} ${args.join(' ')}`,
  };
}

export function getGitSha() {
  const res = run('git', ['rev-parse', '--short', 'HEAD']);
  return res.status === 0 ? res.stdout.trim() : 'local';
}

export function buildStagingImage({ role, dockerfile, target, tag, version = 'v1', gitSha }) {
  const args = [
    'build',
    '--progress=plain',
    '-f',
    dockerfile,
    ...(target ? ['--target', target] : []),
    '--build-arg',
    `AZYNC_IMAGE_VERSION=${version}`,
    '--build-arg',
    `GIT_SHA=${gitSha}`,
    '-t',
    tag,
    '.',
  ];
  const buildRes = run('docker', args, { stdio: 'inherit' });
  if (buildRes.status !== 0) {
    throw new Error(`docker build failed for ${role} (${tag}): ${buildRes.stderr || buildRes.stdout}`);
  }

  const inspectRes = run('docker', [
    'image',
    'inspect',
    '--format',
    '{{.Id}}|{{json .Config}}|{{json .RepoDigests}}',
    tag,
  ]);
  if (inspectRes.status !== 0) {
    throw new Error(`docker image inspect failed for ${tag}: ${inspectRes.stderr}`);
  }
  const [imageId, rawConfig, rawRepoDigests] = inspectRes.stdout.trim().split('|');
  const config = JSON.parse(rawConfig || '{}');
  const user = config.User ?? '';
  if (user !== '10001:10001') {
    throw new Error(`Expected non-root user 10001:10001 on ${tag}, got "${user}"`);
  }
  return {
    role,
    tag,
    imageId,
    immutableRef: `${tag}@${imageId}`,
    user,
    env: config.Env ?? [],
    repoDigests: JSON.parse(rawRepoDigests || '[]'),
    pushExecuted: false,
  };
}

export function runTrivyScan(tag, { ignoreFile } = {}) {
  const localTrivy = run('trivy', ['--version']);
  const ignoreArgs = ignoreFile ? ['--ignorefile', ignoreFile] : [];
  if (localTrivy.status === 0) {
    return run(
      'trivy',
      [
        'image',
        '--timeout',
        '15m',
        '--scanners',
        'vuln,secret',
        '--severity',
        'CRITICAL,HIGH',
        '--ignore-unfixed',
        ...ignoreArgs,
        '--exit-code',
        '1',
        tag,
      ],
      { stdio: 'inherit' },
    );
  }
  const containerIgnoreArgs = ignoreFile
    ? ['-v', `${path.resolve(repoRoot, ignoreFile)}:/ignore/.trivyignore:ro`]
    : [];
  const trivyIgnoreFlag = ignoreFile ? ['--ignorefile', '/ignore/.trivyignore'] : [];
  return run(
    'docker',
    [
      'run',
      '--rm',
      '-v',
      '/var/run/docker.sock:/var/run/docker.sock',
      '-v',
      'azync_trivy_cache:/root/.cache/trivy',
      ...containerIgnoreArgs,
      'aquasec/trivy:0.58.1',
      'image',
      '--timeout',
      '15m',
      '--scanners',
      'vuln,secret',
      '--severity',
      'CRITICAL,HIGH',
      '--ignore-unfixed',
      ...trivyIgnoreFlag,
      '--exit-code',
      '1',
      tag,
    ],
    { stdio: 'inherit' },
  );
}

async function main() {
  const args = process.argv.slice(2);
  const skipScan = args.includes('--skip-scan');
  const versionIdx = args.indexOf('--version');
  const version = versionIdx >= 0 && args[versionIdx + 1] ? args[versionIdx + 1] : 'v1';
  const outIdx = args.indexOf('--out');
  const outPath =
    outIdx >= 0 && args[outIdx + 1]
      ? path.resolve(repoRoot, args[outIdx + 1])
      : path.join(repoRoot, 'poc-results', 'S00-17', 'provenance.json');

  const gitSha = getGitSha();
  const targets = [
    { role: 'migrator', dockerfile: 'infra/docker/backend.Dockerfile', target: 'migrator', tag: `azync-staging-migrator:${version}` },
    { role: 'api', dockerfile: 'infra/docker/backend.Dockerfile', target: 'api', tag: `azync-staging-api:${version}` },
    { role: 'worker', dockerfile: 'infra/docker/backend.Dockerfile', target: 'worker', tag: `azync-staging-worker:${version}` },
    { role: 'proxy', dockerfile: 'infra/docker/proxy.Dockerfile', target: null, tag: `azync-staging-proxy:${version}`, ignoreFile: 'infra/docker/.trivyignore' },
  ];

  const images = [];
  for (const t of targets) {
    console.error(`[staging-build-scan] Building ${t.role} (${t.tag})...`);
    const built = buildStagingImage({ ...t, version, gitSha });
    console.error(`[staging-build-scan] Built ${t.tag} -> ${built.imageId}`);
    let scanStatus = 'SKIPPED';
    if (!skipScan) {
      console.error(`[staging-build-scan] Running Trivy scan (vuln,secret / CRITICAL,HIGH) on ${t.tag}...`);
      const scanRes = runTrivyScan(t.tag, { ignoreFile: t.ignoreFile });
      scanStatus = scanRes.status === 0
        ? (t.ignoreFile ? 'PASS (CRITICAL,HIGH; scoped .trivyignore: CVE-2026-78661, CVE-2026-116591)' : 'PASS (CRITICAL,HIGH)')
        : 'FAIL';
      if (scanRes.status !== 0) {
        const scanOutput = `${scanRes.stdout}\n${scanRes.stderr}`.trim().slice(0, 2000);
        throw new Error(`Trivy scan failed for ${t.tag}: ${scanOutput}`);
      }
      console.error(`[staging-build-scan] Trivy scan ${scanStatus} for ${t.tag}`);
    }
    images.push({ ...built, trivyScan: scanStatus });
  }

  const provenance = {
    generatedAt: new Date().toISOString(),
    gitSha,
    version,
    pushExecuted: false,
    registryTarget: 'local-only (O-12 GHCR/VPS live publish gated)',
    images,
  };
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(provenance, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify(provenance, null, 2));
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
