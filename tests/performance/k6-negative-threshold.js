/* global __ENV */
import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = __ENV.AZYNC_BASE_URL || 'https://host.docker.internal:18443';

export const options = {
  insecureSkipTLSVerify: true,
  vus: 2,
  iterations: 4,
  thresholds: {
    // Intentionally impossible threshold to prove k6 fails closed (exit code 99) for P10.9.
    http_req_duration: ['p(95)<0.001'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/health/live`);
  check(res, { 'health/live is 200': (r) => r.status === 200 });
}
