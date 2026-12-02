import { describe, expect, it } from 'vitest';
import {
  isForbiddenIp,
  parseIpv4,
  parseIpv6,
  SandboxPolicyError,
  validateLaunchPolicy,
  validateTargetDestination,
} from './policy.js';

describe('browser-sandbox policy core', () => {
  it('detects IPv4, IPv6, and IPv4-mapped IPv6 forbidden CIDRs', () => {
    expect(parseIpv4('127.0.0.1')).toBe(0x7f000001);
    expect(parseIpv4('0177.0.0.1')).toBe(0x7f000001);
    expect(parseIpv6('::1')).toBe(1n);
    expect(isForbiddenIp('127.0.0.1').forbidden).toBe(true);
    expect(isForbiddenIp('169.254.169.254').forbidden).toBe(true);
    expect(isForbiddenIp('::ffff:127.0.0.1').forbidden).toBe(true);
    expect(isForbiddenIp('::ffff:169.254.169.254').forbidden).toBe(true);
    expect(isForbiddenIp('::ffff:0a00:0001').forbidden).toBe(true);
    expect(isForbiddenIp('fd00:ec2::254').forbidden).toBe(true);
    expect(isForbiddenIp('93.184.216.34').forbidden).toBe(false);
  });

  it('fails closed on unsafe browser launch configurations', () => {
    expect(() =>
      validateLaunchPolicy({
        mode: 'discovery',
        chromiumArgs: ['--no-sandbox'],
        serviceWorkers: 'block',
      }),
    ).toThrowError(SandboxPolicyError);

    expect(() =>
      validateLaunchPolicy({
        mode: 'pdf-renderer',
        chromiumArgs: [],
        serviceWorkers: 'block',
        allowOutbound: true,
      }),
    ).toThrowError(SandboxPolicyError);
  });

  it('blocks DNS rebinding to private IPv4/IPv6 addresses', async () => {
    await expect(
      validateTargetDestination('https://rebind.example.test/job', {
        lookupAll: async () => [{ address: '10.0.0.5', family: 4 }],
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN_DESTINATION' });
  });
});
