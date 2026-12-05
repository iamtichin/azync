import { realpathSync, rmSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const app = realpathSync(process.cwd());
const relativeApp = relative(root, app).replaceAll('\\', '/');
if (
  ![
    'apps/api',
    'apps/worker',
    'packages/contracts',
    'packages/database',
    'packages/security',
    'packages/observability',
    'packages/browser-sandbox',
    'packages/cv-renderer',
    'packages/job-discovery',
    'packages/jobs',
    'packages/ai-runtime',
  ].includes(relativeApp)
) {
  throw new Error(`Refusing to clean outside a known app: ${app}`);
}
rmSync(resolve(app, 'dist'), { recursive: true, force: true });
