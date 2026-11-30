import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const pubspecPath = resolve(root, 'apps/mobile/pubspec.yaml');
const pubspec = readFileSync(pubspecPath, 'utf8');

const match = pubspec.match(/^environment:\r?\n(?:[ \t]+.*\r?\n)*?[ \t]+flutter:[ \t]*["']?([^"'\r\n]+)["']?/m);
if (!match) {
  console.error(`Missing environment.flutter pin in ${pubspecPath}`);
  process.exit(1);
}
const expected = match[1].trim();

let raw;
try {
  raw = process.platform === 'win32'
    ? execFileSync('cmd.exe', ['/d', '/s', '/c', 'flutter --version --machine'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    : execFileSync('flutter', ['--version', '--machine'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  console.error(`Failed to run "flutter --version --machine": ${detail}`);
  process.exit(1);
}

let actual;
try {
  const parsed = JSON.parse(raw);
  actual = typeof parsed.frameworkVersion === 'string' ? parsed.frameworkVersion.trim() : '';
} catch {
  console.error('Failed to parse JSON output from "flutter --version --machine".');
  process.exit(1);
}

if (!actual || actual !== expected) {
  console.error(`Flutter SDK mismatch: expected ${expected} (apps/mobile/pubspec.yaml), got ${actual || 'unknown'}`);
  process.exit(1);
}

console.log(`Flutter SDK check PASS: ${actual} (matches apps/mobile/pubspec.yaml)`);
