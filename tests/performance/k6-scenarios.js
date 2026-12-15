/* global __ENV */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.AZYNC_BASE_URL || 'https://proxy:8443';
const FAKE_PROVIDER_URL = __ENV.AZYNC_FAKE_PROVIDER_URL || '';
const AUTH_TOKEN = __ENV.AZYNC_AUTH_TOKEN || '';
const SCENARIO_MODE = __ENV.AZYNC_SCENARIO || 'smoke';
const SUMMARY_OUT = __ENV.AZYNC_SUMMARY_OUT || '/out/k6-summary.json';

const apiDuration = new Trend('api_http_req_duration', true);
const apiErrors = new Rate('api_http_errors');
const fakeProviderCalls = new Counter('fake_provider_calls');
const fakeProviderInjectedErrors = new Counter('fake_provider_injected_errors');

const SCENARIO_CONFIGS = {
  smoke: { executor: 'constant-vus', vus: 2, duration: '5s' },
  baseline: { executor: 'constant-vus', vus: 6, duration: '15s' },
  ab: { executor: 'constant-vus', vus: 6, duration: '15s' },
  burst: { executor: 'constant-vus', vus: 16, duration: '10s' },
  mixed: { executor: 'constant-vus', vus: 10, duration: '20s' },
  soak: { executor: 'constant-vus', vus: 6, duration: '25s' },
  recovery: { executor: 'constant-vus', vus: 6, duration: '12s' },
};

const selectedConfig = SCENARIO_CONFIGS[SCENARIO_MODE] || SCENARIO_CONFIGS.smoke;

export const options = {
  insecureSkipTLSVerify: true,
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
  scenarios: {
    [SCENARIO_MODE]: selectedConfig,
  },
  thresholds: {
    api_http_req_duration: ['p(95)<250', 'p(99)<600'],
    api_http_errors: ['rate<0.02'],
    dropped_iterations: ['count==0'],
  },
};

export default function () {
  const roll = Math.random();
  const authHeaders = AUTH_TOKEN
    ? AUTH_TOKEN.startsWith('cookie:')
      ? { Cookie: AUTH_TOKEN.slice(7) }
      : AUTH_TOKEN.startsWith('bearer:')
        ? { Authorization: `Bearer ${AUTH_TOKEN.slice(7)}` }
        : { Authorization: `Bearer ${AUTH_TOKEN}` }
    : {};

  if (SCENARIO_MODE === 'ab') {
    let res;
    let ok;
    if (AUTH_TOKEN && roll < 0.35) {
      res = http.get(`${BASE_URL}/me`, { headers: authHeaders, tags: { route_group: 'me' } });
      ok = check(res, { 'ab me is 200': (r) => r.status === 200 });
    } else if (AUTH_TOKEN && roll < 0.65) {
      res = http.get(`${BASE_URL}/synthetic-items`, {
        headers: authHeaders,
        tags: { route_group: 'synthetic_items' },
      });
      ok = check(res, { 'ab synthetic-items is 200': (r) => r.status === 200 });
    } else if (roll < 0.85) {
      res = http.get(`${BASE_URL}/health/ready`, { tags: { route_group: 'health_ready' } });
      ok = check(res, { 'ab health/ready is 200': (r) => r.status === 200 });
    } else {
      res = http.get(`${BASE_URL}/`, { tags: { route_group: 'root' } });
      ok = check(res, { 'ab root is 200': (r) => r.status === 200 });
    }
    apiDuration.add(res.timings.duration);
    apiErrors.add(!ok);
    sleep(0.02);
    return;
  }

  if (AUTH_TOKEN && roll < 0.25) {
    const res = http.get(`${BASE_URL}/me`, { headers: authHeaders, tags: { route_group: 'auth_me' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'auth me is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (AUTH_TOKEN && roll < 0.45) {
    const res = http.get(`${BASE_URL}/synthetic-items`, {
      headers: authHeaders,
      tags: { route_group: 'synthetic_items_rls' },
    });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'synthetic-items is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (AUTH_TOKEN && roll < 0.55) {
    const res = http.patch(
      `${BASE_URL}/me`,
      JSON.stringify({ displayName: 'Synthetic Bench' }),
      { headers: { ...authHeaders, 'content-type': 'application/json' }, tags: { route_group: 'auth_me_write' } },
    );
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'patch me is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (roll < 0.72) {
    const res = http.get(`${BASE_URL}/health/ready`, { tags: { route_group: 'health_ready' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'health/ready is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (roll < 0.86) {
    const res = http.get(`${BASE_URL}/me`, { tags: { route_group: 'auth_me_unauth' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'me unauth is 401': (r) => r.status === 401 });
    apiErrors.add(!ok);
  } else {
    const res = http.get(`${BASE_URL}/ops/health`, { tags: { route_group: 'ops_boundary' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'ops/health blocked 403': (r) => r.status === 403 });
    apiErrors.add(!ok);
  }

  if (FAKE_PROVIDER_URL && (SCENARIO_MODE === 'mixed' || SCENARIO_MODE === 'recovery' || SCENARIO_MODE === 'burst')) {
    fakeProviderCalls.add(1);
    if (Math.random() < 0.5) {
      const aiRes = http.post(`${FAKE_PROVIDER_URL}/fake-ai/generate`, JSON.stringify({ prompt: 'synthetic' }), {
        headers: { 'content-type': 'application/json' },
        tags: { route_group: 'fake_ai' },
      });
      if (aiRes.status >= 500) {
        fakeProviderInjectedErrors.add(1);
      }
    } else {
      const jobRes = http.get(`${FAKE_PROVIDER_URL}/fake-jobs/feed`, {
        tags: { route_group: 'fake_jobs' },
      });
      if (jobRes.status >= 500) {
        fakeProviderInjectedErrors.add(1);
      }
    }
  }

  sleep(0.05);
}

export function handleSummary(data) {
  return {
    [SUMMARY_OUT]: JSON.stringify(data, null, 2),
  };
}
