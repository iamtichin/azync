import { describe, expect, it } from 'vitest';
import {
  assertLoopbackDevice,
  extractCrashLines,
  parseArgs,
  parseNetstatListeners,
  validateListeningAddresses,
} from '../../tools/bluestacks-dev.mjs';

describe('tools/bluestacks-dev helpers', () => {
  it('parses netstat TCP listeners accurately for target ADB port', () => {
    const sample = [
      '  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1234',
      '  TCP    127.0.0.1:5555         0.0.0.0:0              LISTENING       5292',
      '  TCP    127.0.0.1:5555         127.0.0.1:51234        ESTABLISHED     5292',
    ].join('\n');
    expect(parseNetstatListeners(sample, 5555)).toEqual(['127.0.0.1']);
    expect(parseNetstatListeners(sample, 5556)).toEqual([]);
  });
  it('accepts loopback ADB device targets and rejects remote targets', () => {
    expect(assertLoopbackDevice('127.0.0.1:5555')).toEqual({
      deviceId: '127.0.0.1:5555',
      host: '127.0.0.1',
      port: 5555,
    });
    expect(() => assertLoopbackDevice('192.168.1.25:5555')).toThrow(/Refusing non-loopback ADB device/);
    expect(() => assertLoopbackDevice('emulator-5554')).toThrow(/Refusing non-loopback ADB device/);
    expect(() => assertLoopbackDevice('127.0.0.1:99999')).toThrow(/Invalid ADB port/);
  });

  it('requires loopback-only listeners when port 5555 is bound', () => {
    expect(validateListeningAddresses([], 5555)).toEqual({ listening: false, addresses: [] });
    expect(validateListeningAddresses(['127.0.0.1'], 5555)).toEqual({
      listening: true,
      addresses: ['127.0.0.1'],
    });
    expect(() => validateListeningAddresses(['0.0.0.0'], 5555)).toThrow(
      /Refusing unsafe ADB listener/,
    );
    expect(() => validateListeningAddresses(['127.0.0.1', '192.168.0.10'], 5555)).toThrow(
      /Refusing unsafe ADB listener/,
    );
  });

  it('extracts only real crash lines while ignoring empty logcat headers', () => {
    expect(extractCrashLines('--------- beginning of crash\n\n')).toEqual([]);
    expect(
      extractCrashLines(
        '--------- beginning of crash\n01-01 00:00:00.000 E/AndroidRuntime: FATAL EXCEPTION: main\n',
      ),
    ).toEqual(['01-01 00:00:00.000 E/AndroidRuntime: FATAL EXCEPTION: main']);
  });

  it('parses subcommands and flags cleanly and fails on invalid arguments', () => {
    expect(parseArgs(['test', '--', 'integration_test/custom_test.dart', '--stop'])).toEqual({
      command: 'test',
      stopAfter: true,
      fullAbi: false,
      timeoutMs: 150_000,
      testTarget: 'integration_test/custom_test.dart',
    });
    expect(parseArgs(['ensure', '--device', '127.0.0.1:21503'])).toEqual({
      command: 'ensure',
      stopAfter: false,
      fullAbi: false,
      timeoutMs: 150_000,
      testTarget: 'integration_test/app_test.dart',
      device: '127.0.0.1:21503',
    });
    expect(() => parseArgs(['ensure', '--device', '192.168.1.50:21503'])).toThrow(
      /Refusing non-loopback ADB device/,
    );
    expect(() => parseArgs(['ensure', '--device'])).toThrow(/Invalid --device/);
    expect(() => parseArgs(['smoke', '--bogus'])).toThrow(/Unknown option/);
    expect(() => parseArgs(['ensure', '--timeout-ms', '100'])).toThrow(/Invalid --timeout-ms/);
  });

  it('validates MEmu Player port 21503 loopback listeners', () => {
    const sample = [
      '  TCP    127.0.0.1:21503        0.0.0.0:0              LISTENING       22892',
      '  TCP    127.0.0.1:21503        127.0.0.1:52255        ESTABLISHED     22892',
    ].join('\n');
    const listeners = parseNetstatListeners(sample, 21503);
    expect(listeners).toEqual(['127.0.0.1']);
    expect(validateListeningAddresses(listeners, 21503)).toEqual({
      listening: true,
      addresses: ['127.0.0.1'],
    });
    expect(() => validateListeningAddresses(['0.0.0.0'], 21503)).toThrow(
      /Refusing unsafe ADB listener/,
    );
  });
});
