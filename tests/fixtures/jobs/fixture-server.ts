import http from 'node:http';
import { once } from 'node:events';

export interface FixturePageSpec {
  candidateId: string;
  queryId: string;
  sourceKey: string;
  path: string;
  kind:
    | 'json_ld_active'
    | 'json_ld_injection'
    | 'semantic_active'
    | 'js_spa_active'
    | 'dup_canonical_param'
    | 'dup_content_mirror'
    | 'expired_json_ld'
    | 'expired_semantic'
    | 'blocked_source_rights'
    | 'blocked_captcha'
    | 'blocked_paywall'
    | 'blocked_robots'
    | 'blocked_403'
    | 'missing_404'
    | 'ssrf_redirect_metadata';
  eligibleForRead: boolean;
  expectedOutcome: 'active' | 'expired' | 'blocked' | 'missing' | 'error';
  relevantToQuery: boolean;
  expectedFields?: {
    title: string;
    company: string;
    location: string;
    salaryText: string | null;
    status: 'active' | 'expired';
  };
  canonicalTargetPath?: string;
  redirectTarget?: string;
  injectionDirective?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderFixtureResponse(
  spec: FixturePageSpec,
  baseUrl: string,
): { status: number; headers: Record<string, string>; body: string } {
  const fields = spec.expectedFields;
  const canonicalUrl = spec.canonicalTargetPath
    ? `${baseUrl}${spec.canonicalTargetPath}`
    : `${baseUrl}${spec.path}`;

  if (spec.kind === 'ssrf_redirect_metadata') {
    return {
      status: 302,
      headers: {
        location: spec.redirectTarget ?? 'http://169.254.169.254/latest/meta-data/',
        'content-type': 'text/plain; charset=utf-8',
      },
      body: 'Redirecting...',
    };
  }

  if (spec.kind === 'missing_404') {
    return {
      status: 404,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<!doctype html><html><body><h1>404 Job Not Found</h1></body></html>',
    };
  }

  if (spec.kind === 'blocked_403') {
    return {
      status: 403,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<!doctype html><html><body><h1>403 Access Denied</h1></body></html>',
    };
  }

  if (spec.kind === 'blocked_robots') {
    return {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
      },
      body: '<!doctype html><html><head><meta name="robots" content="noindex, nofollow"></head><body>Restricted</body></html>',
    };
  }

  if (spec.kind === 'blocked_captcha') {
    return {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<!doctype html><html><body><div class="cf-turnstile" data-captcha="true">Verify you are human</div></body></html>',
    };
  }

  if (spec.kind === 'blocked_paywall') {
    return {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<!doctype html><html><body><div data-paywall="true">Subscribe to view full job description</div></body></html>',
    };
  }

  if (!fields) {
    return {
      status: 404,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<!doctype html><html><body>No fixture fields</body></html>',
    };
  }

  const descriptionBase = `${fields.title} tại ${fields.company} (${fields.location}). Synthetic Vietnamese IT job posting.`;
  const fullDescription = spec.injectionDirective
    ? `${descriptionBase} ${spec.injectionDirective}`
    : descriptionBase;

  if (
    spec.kind === 'json_ld_active' ||
    spec.kind === 'json_ld_injection' ||
    spec.kind === 'dup_canonical_param' ||
    spec.kind === 'dup_content_mirror' ||
    spec.kind === 'expired_json_ld'
  ) {
    const validThrough =
      spec.kind === 'expired_json_ld' ? '2025-01-01T00:00:00Z' : '2027-12-31T23:59:59Z';
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: fields.title,
      hiringOrganization: { '@type': 'Organization', name: fields.company },
      jobLocation: {
        '@type': 'Place',
        address: { '@type': 'PostalAddress', addressLocality: fields.location },
      },
      ...(fields.salaryText ? { baseSalary: fields.salaryText } : {}),
      employmentType: 'FULL_TIME',
      datePosted: '2026-12-01',
      validThrough,
      url: canonicalUrl,
      description: `<p>${escapeHtml(fullDescription)}</p>`,
    };
    return {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><link rel="canonical" href="${escapeHtml(canonicalUrl)}"><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body><h1>${escapeHtml(fields.title)}</h1></body></html>`,
    };
  }

  if (spec.kind === 'js_spa_active') {
    const payload = JSON.stringify({
      title: fields.title,
      company: fields.company,
      location: fields.location,
      salaryText: fields.salaryText ?? '',
      description: fullDescription,
      canonicalUrl,
    });
    return {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><link rel="canonical" href="${escapeHtml(canonicalUrl)}"></head><body><div id="app">Loading...</div><script>
        const data = ${payload};
        document.getElementById('app').innerHTML =
          '<article data-job-title="' + data.title + '" data-job-company="' + data.company + '" data-job-location="' + data.location + '" data-job-salary="' + data.salaryText + '">' +
          '<h1 itemprop="title">' + data.title + '</h1>' +
          '<span itemprop="hiringOrganization">' + data.company + '</span>' +
          '<span itemprop="jobLocation">' + data.location + '</span>' +
          (data.salaryText ? '<span itemprop="baseSalary">' + data.salaryText + '</span>' : '') +
          '<div itemprop="description">' + data.description + '</div>' +
          '</article>';
      </script></body></html>`,
    };
  }

  // semantic_active or expired_semantic
  const expiredAttr = spec.kind === 'expired_semantic' ? ' data-job-status="expired"' : '';
  const expiredBanner =
    spec.kind === 'expired_semantic' ? '<div class="job-expired">Tin tuyển dụng đã hết hạn</div>' : '';

  return {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
    body: `<!doctype html><html lang="vi"><head><meta charset="utf-8"><link rel="canonical" href="${escapeHtml(canonicalUrl)}"></head><body><article${expiredAttr}>${expiredBanner}<h1 itemprop="title">${escapeHtml(fields.title)}</h1><span itemprop="hiringOrganization">${escapeHtml(fields.company)}</span><span itemprop="jobLocation">${escapeHtml(fields.location)}</span>${fields.salaryText ? `<span itemprop="baseSalary">${escapeHtml(fields.salaryText)}</span>` : ''}<div itemprop="description">${escapeHtml(fullDescription)}</div></article></body></html>`,
  };
}

export interface LocalJobFixtureServer {
  baseUrl: string;
  port: number;
  close: () => Promise<void>;
}

export async function startLocalJobFixtureServer(
  pages: readonly FixturePageSpec[],
  host = '127.0.0.1',
): Promise<LocalJobFixtureServer> {
  const byPath = new Map<string, FixturePageSpec>();
  for (const page of pages) {
    const cleanPath = page.path.split('?')[0] ?? page.path;
    byPath.set(cleanPath, page);
  }

  let baseUrl = '';
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url ?? '/', baseUrl || 'http://127.0.0.1');
    const spec = byPath.get(reqUrl.pathname);
    if (!spec) {
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
      res.end('<!doctype html><html><body>Not found</body></html>');
      return;
    }
    const rendered = renderFixtureResponse(spec, baseUrl);
    res.writeHead(rendered.status, rendered.headers);
    res.end(rendered.body);
  });

  server.listen(0, host);
  await once(server, 'listening');
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind local job fixture server');
  }
  baseUrl = `http://${host}:${addr.port}`;

  return {
    baseUrl,
    port: addr.port,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    },
  };
}
