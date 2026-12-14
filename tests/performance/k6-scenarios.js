/* global __ENV */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.AZYNC_BASE_URL || 'https://host.docker.internal:18443';
const FAKE_PROVIDER_URL = __ENV.AZYNC_FAKE_PROVIDER_URL || '';
const SCENARIO_MODE = __ENV.AZYNC_SCENARIO || 'smoke';
const SUMMARY_OUT = __ENV.AZYNC_SUMMARY_OUT || '/out/k6-summary.json';

const apiDuration = new Trend('api_http_req_duration', true);
const apiErrors = new Rate('api_http_errors');
const fakeProviderCalls = new Counter('fake_provider_calls');
const fakeProviderInjectedErrors = new Counter('fake_provider_injected_errors');

const SCENARIO_CONFIGS = {
  smoke: { executor: 'constant-vus', vus: 2, duration: '5s' },
  baseline: { executor: 'constant-vus', vus: 6, duration: '15s' },
  burst: { executor: 'constant-vus', vus: 16, duration: '10s' },
  mixed: { executor: 'constant-vus', vus: 10, duration: '20s' },
  soak: { executor: 'constant-vus', vus: 6, duration: '25s' },
  recovery: { executor: 'constant-vus', vus: 6, duration: '12s' },
};

const selectedConfig = SCENARIO_CONFIGS[SCENARIO_MODE] || SCENARIO_CONFIGS.smoke;

export const options = {
  insecureSkipTLSVerify: true,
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

  if (roll < 0.35) {
    const res = http.get(`${BASE_URL}/health/ready`, { tags: { route_group: 'health_ready' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'health/ready is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (roll < 0.65) {
    const res = http.get(`${BASE_URL}/`, { tags: { route_group: 'api_root' } });
    apiDuration.add(res.timings.duration);
    const ok = check(res, { 'root is 200': (r) => r.status === 200 });
    apiErrors.add(!ok);
  } else if (roll < 0.85) {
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
