import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const composeFile = path.join(repoRoot, 'infra', 'docker', 'compose.sandbox.yml');
const projectName = `azync-s00-09-${process.pid}`;

const composeEnv: NodeJS.ProcessEnv = {
  ...process.env,
  AZYNC_SANDBOX_IMAGE: 'azync-browser-sandbox:s00-09',
  AZYNC_SANDBOX_DATA_NETWORK: `${projectName}_data`,
  AZYNC_SANDBOX_DISCOVERY_NETWORK: `${projectName}_discovery`,
  AZYNC_SANDBOX_RENDERER_NETWORK: `${projectName}_renderer`,
  AZYNC_SANDBOX_PG_DB: 'azync_sandbox_db',
};

async function runCompose(args: string[], timeoutMs = 180_000): Promise<{ stdout: string; stderr: string }> {
  return execFileAsync('docker', ['compose', '-p', projectName, '-f', composeFile, ...args], {
    cwd: repoRoot,
    env: composeEnv,
    timeout: timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
  });
}

async function execInContainer(
  service: 'discovery-sandbox' | 'pdf-renderer-sandbox',
  cmd: string[],
  timeoutMs = 90_000,
): Promise<{ stdout: string; stderr: string }> {
  return runCompose(['exec', '-T', service, ...cmd], timeoutMs);
}

describe('S00-09 Real Docker Browser Sandbox & Network Isolation (P08.11, P09.4)', () => {
  beforeAll(async () => {
    await runCompose(['build', 'discovery-sandbox'], 300_000);
    await runCompose(['up', '-d', '--wait'], 180_000);
  }, 360_000);

  afterAll(async () => {
    await runCompose(['down', '-v', '--remove-orphans'], 120_000).catch(() => {});
  }, 120_000);

  it('enforces non-root uid 10001, seccomp=2, NoNewPrivs=1, CapEff=0, read-only rootfs, no docker.sock, and zero secrets', async () => {
    for (const service of ['discovery-sandbox', 'pdf-renderer-sandbox'] as const) {
      const { stdout } = await execInContainer(service, [
        'node',
        '-e',
        `
        const fs = require('node:fs');
        const status = fs.readFileSync('/proc/self/status', 'utf8');
        const uid = process.getuid();
        const gid = process.getgid();
        const dockerSockExists = fs.existsSync('/var/run/docker.sock');
        let rootfsWritable = false;
        try { fs.writeFileSync('/etc/azync-probe', 'x'); rootfsWritable = true; } catch {}
        const seccomp = (status.match(/^Seccomp:\\s+(\\d+)/m) || [])[1];
        const noNewPrivs = (status.match(/^NoNewPrivs:\\s+(\\d+)/m) || [])[1];
        const capEff = (status.match(/^CapEff:\\s+([0-9a-f]+)/mi) || [])[1];
        const secretKeys = Object.keys(process.env).filter(k => /PASSWORD|SECRET|TOKEN|DATABASE_URL|API_KEY/i.test(k));
        console.log(JSON.stringify({ uid, gid, dockerSockExists, rootfsWritable, seccomp, noNewPrivs, capEff, secretKeys }));
        `,
      ]);
      const info = JSON.parse(stdout.trim()) as {
        uid: number;
        gid: number;
        dockerSockExists: boolean;
        rootfsWritable: boolean;
        seccomp: string;
        noNewPrivs: string;
        capEff: string;
        secretKeys: string[];
      };
      expect(info.uid).toBe(10001);
      expect(info.gid).toBe(10001);
      expect(info.dockerSockExists).toBe(false);
      expect(info.rootfsWritable).toBe(false);
      expect(info.seccomp).toBe('2');
      expect(info.noNewPrivs).toBe('1');
      expect(info.capEff).toBe('0000000000000000');
      expect(info.secretKeys).toEqual([]);
    }
  });

  it('isolates discovery-sandbox from postgres data network and denies all outbound in pdf-renderer-sandbox (P09.4)', async () => {
    const discoveryProbe = await execInContainer('discovery-sandbox', [
      'node',
      '-e',
      `
      const net = require('node:net');
      const sock = net.createConnection({ host: 'postgres', port: 5432, timeout: 2000 });
      sock.on('connect', () => { console.log('CONNECTED'); sock.destroy(); process.exit(1); });
      sock.on('timeout', () => { console.log('TIMEOUT'); sock.destroy(); });
      sock.on('error', (e) => { console.log('ERROR:' + e.code); });
      `,
    ]);
    expect(discoveryProbe.stdout.trim()).toMatch(/^(ERROR:(ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNREFUSED)|TIMEOUT)$/);

    const rendererProbe = await execInContainer('pdf-renderer-sandbox', [
      'node',
      '-e',
      `
      const net = require('node:net');
      const check = (host, port) => new Promise((resolve) => {
        const sock = net.createConnection({ host, port, timeout: 2000 });
        sock.on('connect', () => { sock.destroy(); resolve('CONNECTED'); });
        sock.on('timeout', () => { sock.destroy(); resolve('TIMEOUT'); });
        sock.on('error', (e) => { resolve('ERROR:' + e.code); });
      });
      Promise.all([check('1.1.1.1', 80), check('postgres', 5432)]).then((res) => {
        console.log(JSON.stringify(res));
      });
      `,
    ]);
    const rendererResults = JSON.parse(rendererProbe.stdout.trim()) as string[];
    expect(rendererResults.every((r) => r !== 'CONNECTED')).toBe(true);
  }, 30_000);

  it('runs real Chromium WITHOUT --no-sandbox inside discovery-sandbox blocking subresources/service-workers and renders PDF in pdf-renderer-sandbox (P08.11)', async () => {
    const discoveryScript = `
      import http from 'node:http';
      import fs from 'node:fs';
      import { IsolatedBrowserRunner } from '/app/dist/index.js';

      let trapHits = 0;
      let swHits = 0;
      const trap = http.createServer((req, res) => { trapHits += 1; res.writeHead(200); res.end('trap'); });
      await new Promise((r) => trap.listen(0, '127.0.0.1', r));
      const trapPort = trap.address().port;

      const benign = http.createServer((req, res) => {
        if (req.url === '/sw.js') {
          swHits += 1;
          res.writeHead(200, { 'content-type': 'application/javascript' });
          res.end('self.addEventListener("install", () => {});');
          return;
        }
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end(\`<!doctype html><html><head><title>Synthetic Fixture</title></head><body>
          <img src="http://169.254.169.254/latest/meta-data/" />
          <img src="http://127.0.0.1:\${trapPort}/img-trap" />
          <script>
            window.__fetchBlocked = false;
            fetch('http://127.0.0.1:' + \${trapPort} + '/fetch-trap').catch(() => { window.__fetchBlocked = true; });
          </script>
        </body></html>\`);
      });
      await new Promise((r) => benign.listen(0, '127.0.0.1', r));
      const benignPort = benign.address().port;

      const runner = new IsolatedBrowserRunner({
        mode: 'discovery',
        chromiumArgs: [],
        authorizedFixtureAllowlist: ['127.0.0.1:' + benignPort],
      });

      const { result, audit } = await runner.runSession(async (page) => {
        await page.goto('http://127.0.0.1:' + benignPort + '/page.html', { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        const title = await page.title();
        const flags = await page.evaluate(async () => {
          let swOutcome = 'unavailable';
          if ('serviceWorker' in navigator) {
            swOutcome = await Promise.race([
              navigator.serviceWorker.register('/sw.js').then(() => 'registered', (e) => 'rejected:' + String(e && e.message || e)),
              new Promise((r) => setTimeout(() => r('blocked_timeout'), 500)),
            ]);
            const regs = await navigator.serviceWorker.getRegistrations();
            return { swOutcome, swRegCount: regs.length, fetchBlocked: window.__fetchBlocked };
          }
          return { swOutcome: 'unavailable', swRegCount: 0, fetchBlocked: window.__fetchBlocked };
        });
        return { title, ...flags };
      });

      benign.close();
      trap.close();

      console.log(JSON.stringify({
        result,
        trapHits,
        swHits,
        blockedCount: audit.blockedRequests.length,
        blockedUrls: audit.blockedRequests.map((b) => b.url),
        profileCleanedUp: audit.profileCleanedUp,
        profileStillExists: fs.existsSync(audit.profileDir),
      }));
    `;

    const discoveryOut = await execInContainer('discovery-sandbox', [
      'node',
      '--input-type=module',
      '-e',
      discoveryScript,
    ]);
    const discoveryJson = JSON.parse(discoveryOut.stdout.trim()) as {
      result: { title: string; swOutcome: string; swRegCount: number; fetchBlocked: boolean };
      trapHits: number;
      swHits: number;
      blockedCount: number;
      blockedUrls: string[];
      profileCleanedUp: boolean;
      profileStillExists: boolean;
    };
    expect(discoveryJson.result.title).toBe('Synthetic Fixture');
    expect(discoveryJson.result.swOutcome).not.toBe('registered');
    expect(discoveryJson.result.swRegCount).toBe(0);
    expect(discoveryJson.swHits).toBe(0);
    expect(discoveryJson.result.fetchBlocked).toBe(true);
    expect(discoveryJson.trapHits).toBe(0);
    expect(discoveryJson.blockedCount).toBeGreaterThanOrEqual(2);
    expect(discoveryJson.profileCleanedUp).toBe(true);
    expect(discoveryJson.profileStillExists).toBe(false);

    const pdfScript = `
      import fs from 'node:fs';
      import { IsolatedBrowserRunner } from '/app/dist/index.js';

      const runner = new IsolatedBrowserRunner({
        mode: 'pdf-renderer',
        chromiumArgs: [],
      });

      const { result, audit } = await runner.runSession(async (page) => {
        await page.setContent('<!doctype html><html><body><h1>Azync Synthetic PDF</h1><img src="http://169.254.169.254/leak" /></body></html>');
        const pdf = await page.pdf({ format: 'A4' });
        return { header: pdf.subarray(0, 4).toString('ascii'), bytes: pdf.byteLength };
      });

      console.log(JSON.stringify({
        result,
        blockedRequests: audit.blockedRequests,
        profileCleanedUp: audit.profileCleanedUp,
        profileStillExists: fs.existsSync(audit.profileDir),
      }));
    `;

    const pdfOut = await execInContainer('pdf-renderer-sandbox', [
      'node',
      '--input-type=module',
      '-e',
      pdfScript,
    ]);
    const pdfJson = JSON.parse(pdfOut.stdout.trim()) as {
      result: { header: string; bytes: number };
      blockedRequests: Array<{ url: string; reason: string }>;
      profileCleanedUp: boolean;
      profileStillExists: boolean;
    };
    expect(pdfJson.result.header).toBe('%PDF');
    expect(pdfJson.result.bytes).toBeGreaterThan(500);
    expect(pdfJson.blockedRequests.some((b) => b.url.includes('169.254.169.254'))).toBe(true);
    expect(pdfJson.profileCleanedUp).toBe(true);
    expect(pdfJson.profileStillExists).toBe(false);
  }, 180_000);
});
