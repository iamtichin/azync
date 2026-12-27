import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..');
export const MOBILE_DIR = path.resolve(REPO_ROOT, 'apps/mobile');

const DEFAULT_BLUESTACKS_DEVICE = '127.0.0.1:5555';
const MEMU_FALLBACK_DEVICE = '127.0.0.1:21503';
const ENV_DEVICE_ID =
  process.env.AZYNC_ANDROID_DEVICE || process.env.AZYNC_BLUESTACKS_DEVICE || '';
const DEFAULT_INSTANCE = process.env.AZYNC_BLUESTACKS_INSTANCE || 'Pie64';
const DEFAULT_EXE =
  process.env.AZYNC_BLUESTACKS_EXE || 'C:\\Program Files\\BlueStacks_nxt\\HD-Player.exe';
const APP_PACKAGE = 'com.azync.mobile';
const MAIN_ACTIVITY = `${APP_PACKAGE}/.MainActivity`;
const APK_RELATIVE_PATH = 'build\\app\\outputs\\flutter-apk\\app-debug.apk';

/**
 * Validates that the target ADB device ID is strictly a loopback TCP endpoint.
 */
export function assertLoopbackDevice(deviceId) {
  const value = String(deviceId || '').trim();
  const match = value.match(/^(127\.0\.0\.1|localhost):(\d+)$/);
  if (!match) {
    throw new Error(`Refusing non-loopback ADB device "${value}"; expected 127.0.0.1:<port>.`);
  }
  const port = Number(match[2]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid ADB port in "${value}".`);
  }
  return { deviceId: value, host: match[1], port };
}

/**
 * Extracts listening IP addresses for the given TCP port from `netstat -ano -p tcp` output.
 */
export function parseNetstatListeners(netstatOutput, port) {
  const addresses = [];
  const portSuffix = `:${port}`;
  for (const rawLine of String(netstatOutput || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('TCP')) continue;
    const cols = line.split(/\s+/);
    if (cols.length < 4) continue;
    const localEndpoint = cols[1];
    const state = cols[3];
    if (state !== 'LISTENING' || !localEndpoint.endsWith(portSuffix)) continue;
    addresses.push(localEndpoint.slice(0, -portSuffix.length));
  }
  return addresses;
}

/**
 * Ensures every listening address for the ADB port is loopback-only.
 */
export function validateListeningAddresses(addresses, port) {
  const cleaned = addresses.map((addr) => String(addr).trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return { listening: false, addresses: [] };
  }
  for (const addr of cleaned) {
    if (addr !== '127.0.0.1' && addr !== '::1' && addr !== '[::1]') {
      throw new Error(
        `Refusing unsafe ADB listener "${addr}" on port ${port}; expected loopback-only 127.0.0.1.`,
      );
    }
  }
  return { listening: true, addresses: cleaned };
}

/**
 * Filters adb logcat -b crash output into actionable crash lines.
 */
export function extractCrashLines(logOutput) {
  return String(logOutput || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('--------- beginning of '));
}

/**
 * Parses subcommand and flags for tools/bluestacks-dev.mjs.
 */
export function parseArgs(argv) {
  const args = [...argv];
  const command = args.shift() || 'help';
  let stopAfter = false;
  let fullAbi = false;
  let timeoutMs = 150_000;
  let testTarget = 'integration_test/app_test.dart';
  let device;

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === '--') continue;
    if (token === '--stop') {
      stopAfter = true;
    } else if (token === '--keep-open') {
      stopAfter = false;
    } else if (token === '--full-abi') {
      fullAbi = true;
    } else if (token === '--device') {
      const next = args[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error(`Invalid --device value: ${String(next)}`);
      }
      assertLoopbackDevice(next);
      device = next.trim();
      i += 1;
    } else if (token === '--timeout-ms') {
      const next = Number(args[i + 1]);
      if (!Number.isFinite(next) || next < 5_000) {
        throw new Error(`Invalid --timeout-ms value: ${String(args[i + 1])}`);
      }
      timeoutMs = next;
      i += 1;
    } else if (!token.startsWith('-') && command === 'test') {
      testTarget = token;
    } else {
      throw new Error(`Unknown option or unexpected argument: ${token}`);
    }
  }

  return {
    command,
    stopAfter,
    fullAbi,
    timeoutMs,
    testTarget,
    ...(device !== undefined ? { device } : {}),
  };
}

function assertWindowsHost() {
  if (process.platform !== 'win32') {
    throw new Error('BlueStacks 5 host workflow is supported on Windows hosts only.');
  }
}

function runCapture(cmd, args, cwd = REPO_ROOT, timeout = 15_000) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    timeout,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function runInherited(cmd, args, cwd = REPO_ROOT) {
  const result = spawnSync(cmd, args, {
    cwd,
    stdio: 'inherit',
  });
  if (result.error) {
    throw result.error;
  }
  if (typeof result.status === 'number' && result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${cmd} ${args.join(' ')}`);
  }
}

function runFlutterInherited(flutterArgs) {
  runInherited('cmd.exe', ['/d', '/s', '/c', 'flutter', ...flutterArgs], MOBILE_DIR);
}

function inspectAdbPort(port) {
  const raw = runCapture('netstat', ['-ano', '-p', 'tcp']);
  return validateListeningAddresses(parseNetstatListeners(raw, port), port);
}

function isBooted(deviceId) {
  try {
    const out = runCapture('adb', ['-s', deviceId, 'shell', 'getprop', 'sys.boot_completed'], REPO_ROOT, 10_000);
    return out.trim() === '1';
  } catch {
    return false;
  }
}

function isDeviceOnline(deviceId) {
  try {
    const out = runCapture('adb', ['devices'], REPO_ROOT, 10_000);
    return out.split(/\r?\n/).some((line) => line.trim() === `${deviceId}\tdevice`);
  } catch {
    return false;
  }
}

function isHdPlayerRunning() {
  try {
    const out = runCapture('tasklist', ['/FI', 'IMAGENAME eq HD-Player.exe', '/NH'], REPO_ROOT, 10_000);
    return out.toLowerCase().includes('hd-player.exe');
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function tryWarmSession(targetDeviceId) {
  const { deviceId, port } = assertLoopbackDevice(targetDeviceId);
  const portState = inspectAdbPort(port);
  if (!portState.listening) {
    return null;
  }
  if (!isDeviceOnline(deviceId)) {
    try {
      runCapture('adb', ['connect', deviceId], REPO_ROOT, 10_000);
    } catch {
      // Retry / fall through to boot check.
    }
  }
  if (isBooted(deviceId)) {
    return deviceId;
  }
  return null;
}

async function ensureReady({ timeoutMs = 150_000, device } = {}) {
  assertWindowsHost();
  const explicitDevice = device || ENV_DEVICE_ID;
  const targetDevice = explicitDevice || DEFAULT_BLUESTACKS_DEVICE;
  const { deviceId, port } = assertLoopbackDevice(targetDevice);
  runCapture('adb', ['start-server'], REPO_ROOT, 20_000);

  const warmPrimary = tryWarmSession(deviceId);
  if (warmPrimary) {
    const label = deviceId === MEMU_FALLBACK_DEVICE ? 'MEmu Player' : 'Android device';
    console.log(`${label} ready (${deviceId}, loopback-verified, warm session reused).`);
    return deviceId;
  }

  if (!explicitDevice) {
    const warmMemu = tryWarmSession(MEMU_FALLBACK_DEVICE);
    if (warmMemu) {
      console.log(
        `MEmu Player ready (${warmMemu}, loopback-verified, warm session reused).`,
      );
      return warmMemu;
    }
  }

  if (explicitDevice && deviceId !== DEFAULT_BLUESTACKS_DEVICE) {
    throw new Error(
      `Explicit Android device ${deviceId} is not listening or booted on loopback.`,
    );
  }

  if (!isHdPlayerRunning()) {
    if (!existsSync(DEFAULT_EXE)) {
      throw new Error(
        `BlueStacks executable not found at "${DEFAULT_EXE}". Set AZYNC_BLUESTACKS_EXE or install BlueStacks 5.`,
      );
    }
    console.log(`Starting BlueStacks instance "${DEFAULT_INSTANCE}"...`);
    const child = spawn(DEFAULT_EXE, ['--instance', DEFAULT_INSTANCE], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
  } else {
    console.log('HD-Player already running; waiting for ADB boot completion...');
  }

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const listener = inspectAdbPort(port);
    if (listener.listening) {
      if (!isDeviceOnline(deviceId)) {
        try {
          runCapture('adb', ['connect', deviceId], REPO_ROOT, 10_000);
        } catch {
          // Retry until adbd inside guest accepts connections.
        }
      }
      if (isBooted(deviceId)) {
        const info = runCapture(
          'adb',
          [
            '-s',
            deviceId,
            'shell',
            'echo "ANDROID=$(getprop ro.build.version.release) SDK=$(getprop ro.build.version.sdk) ABI=$(getprop ro.product.cpu.abi)"',
          ],
          REPO_ROOT,
          10_000,
        ).trim();
        console.log(`BlueStacks ready (${deviceId}, ${info}).`);
        return deviceId;
      }
    }
    await sleep(2_000);
  }

  throw new Error(`Timed out after ${timeoutMs}ms waiting for BlueStacks (${deviceId}) boot.`);
}

async function stopBlueStacks() {
  assertWindowsHost();
  if (!isHdPlayerRunning()) {
    console.log('BlueStacks (HD-Player.exe) is not running; nothing to stop.');
    return;
  }
  try {
    runCapture('taskkill', ['/IM', 'HD-Player.exe'], REPO_ROOT, 10_000);
  } catch {
    // Fall through to wait/force check.
  }
  const waitEnd = Date.now() + 15_000;
  while (Date.now() < waitEnd && isHdPlayerRunning()) {
    await sleep(1_000);
  }
  if (isHdPlayerRunning()) {
    try {
      runCapture('taskkill', ['/IM', 'HD-Player.exe', '/F', '/T'], REPO_ROOT, 10_000);
    } catch {
      // Ignore if already exited.
    }
  }
  console.log('BlueStacks (HD-Player) stopped.');
}

function buildTargetArgs(fullAbi) {
  return fullAbi ? [] : ['--target-platform=android-x64'];
}

function runSmokeLifecycle(deviceId, fullAbi) {
  runFlutterInherited(['build', 'apk', '--debug', '--no-pub', ...buildTargetArgs(fullAbi)]);
  runInherited('adb', ['-s', deviceId, 'install', '-r', APK_RELATIVE_PATH], MOBILE_DIR);
  runCapture('adb', ['-s', deviceId, 'logcat', '-b', 'crash', '-c'], MOBILE_DIR, 5_000);
  runInherited('adb', ['-s', deviceId, 'shell', 'am', 'start', '-W', '-n', MAIN_ACTIVITY], MOBILE_DIR);
  runInherited('adb', ['-s', deviceId, 'shell', 'am', 'force-stop', APP_PACKAGE], MOBILE_DIR);
  runInherited('adb', ['-s', deviceId, 'shell', 'am', 'start', '-W', '-n', MAIN_ACTIVITY], MOBILE_DIR);

  const windowDump = runCapture(
    'adb',
    ['-s', deviceId, 'shell', 'dumpsys', 'window', 'windows'],
    MOBILE_DIR,
    10_000,
  );
  if (!windowDump.includes(MAIN_ACTIVITY)) {
    throw new Error(`Expected ${MAIN_ACTIVITY} in dumpsys window windows after relaunch.`);
  }

  const crashRaw = runCapture('adb', ['-s', deviceId, 'logcat', '-b', 'crash', '-d'], MOBILE_DIR, 10_000);
  const crashes = extractCrashLines(crashRaw);
  if (crashes.length > 0) {
    throw new Error(`Detected ${crashes.length} Android crash log line(s):\n${crashes.join('\n')}`);
  }
  console.log(`BlueStacks smoke PASS (${MAIN_ACTIVITY} relaunched cleanly after force-stop; 0 crashes).`);
}

function printHelp() {
  console.log(`Usage: node tools/bluestacks-dev.mjs <command> [options]
Commands:
  ensure                 Verify warm BlueStacks (127.0.0.1:5555) or MEmu (127.0.0.1:21503), or start BlueStacks Pie64
  test [path]            Run flutter test on target loopback device (--no-pub --reporter=expanded)
  smoke                  Build android-x64 debug APK, install, cold start, force-stop, relaunch, 0-crash check
  run                    Launch interactive flutter run on target loopback device (--no-pub, supports hot reload)
  stop                   Stop HD-Player.exe cleanly (never kills MEmu Player)

Options:
  --device <host:port>   Explicit loopback ADB device (overrides AZYNC_ANDROID_DEVICE / AZYNC_BLUESTACKS_DEVICE)
  --stop                 Stop BlueStacks (HD-Player.exe) after test/smoke finishes (default keeps it warm)
  --full-abi             Build all Android ABIs in smoke instead of android-x64 only
  --timeout-ms <ms>      Boot timeout in milliseconds (default: 150000)`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.command === 'help' || opts.command === '--help' || opts.command === '-h') {
    printHelp();
    return;
  }
  if (opts.command === 'stop') {
    await stopBlueStacks();
    return;
  }

  let deviceId;
  try {
    deviceId = await ensureReady({ timeoutMs: opts.timeoutMs, device: opts.device });
    if (opts.command === 'ensure') {
      return;
    }
    if (opts.command === 'test') {
      runFlutterInherited([
        'test',
        opts.testTarget,
        '-d',
        deviceId,
        '--no-pub',
        '--reporter=expanded',
      ]);
      return;
    }
    if (opts.command === 'smoke') {
      runSmokeLifecycle(deviceId, opts.fullAbi);
      return;
    }
    if (opts.command === 'run') {
      runFlutterInherited(['run', '-d', deviceId, '--no-pub']);
      return;
    }
    throw new Error(`Unknown command "${opts.command}". Run with --help for usage.`);
  } finally {
    if (opts.stopAfter) {
      await stopBlueStacks();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
