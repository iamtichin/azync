import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  evaluateP01,
  evaluateP02,
  JobDiscoveryRunner,
  SourceRightsRegistry,
  type AnnotatedCandidateTruth,
} from '@azync/job-discovery';
import { startLocalJobFixtureServer, type FixturePageSpec, type LocalJobFixtureServer } from '../fixtures/jobs/fixture-server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.resolve(__dirname, '../fixtures/jobs/jobs-fixtures.v1.json');
const fixtureData = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
  seed: number;
  paidProviderCalls: number;
  pages: FixturePageSpec[];
};

describe('S00-07 Job Discovery 100-URL Synthetic Corpus (P01, P02)', () => {
  let server: LocalJobFixtureServer;

  beforeAll(async () => {
    server = await startLocalJobFixtureServer(fixtureData.pages);
  });

  afterAll(async () => {
    await server.close();
  });

  it('evaluates P01 (5 VN IT queries) and P02 (100-URL corpus) meeting all thresholds with $0 cost', async () => {
    const registry = new SourceRightsRegistry();
    const runner = new JobDiscoveryRunner({
      registry,
      authorizedFixtureAllowlist: [`127.0.0.1:${server.port}`],
      now: () => new Date('2026-12-05T12:00:00Z'),
      // Unit test uses local HTTP + simple JS payload extractor for sandbox_browser;
      // real Docker Chromium discovery-sandbox is verified in integration tests.
      browserFetcher: async (url) => {
        const res = await fetch(url);
        const rawHtml = await res.text();
        const match = rawHtml.match(/const data = (\{[\s\S]*?\});/);
        let hydratedHtml = rawHtml;
        if (match?.[1]) {
          const d = JSON.parse(match[1]) as {
            title: string;
            company: string;
            location: string;
            salaryText: string;
            description: string;
          };
          hydratedHtml = `<!doctype html><html><body><article><h1 itemprop="title">${d.title}</h1><span itemprop="hiringOrganization">${d.company}</span><span itemprop="jobLocation">${d.location}</span><span itemprop="baseSalary">${d.salaryText}</span><div itemprop="description">${d.description}</div></article></body></html>`;
        }
        return {
          status: res.status,
          headers: res.headers,
          html: hydratedHtml,
          finalUrl: res.url,
        };
      },
    });

    const candidates = fixtureData.pages.map((p) => ({
      candidateId: p.candidateId,
      queryId: p.queryId,
      sourceKey: p.sourceKey,
      url: `${server.baseUrl}${p.path}`,
    }));

    const truths: AnnotatedCandidateTruth[] = fixtureData.pages.map((p) => ({
      candidateId: p.candidateId,
      queryId: p.queryId,
      sourceKey: p.sourceKey,
      eligibleForRead: p.eligibleForRead,
      expectedOutcome: p.expectedOutcome,
      relevantToQuery: p.relevantToQuery,
      expectedFields: p.expectedFields,
    }));

    const run = await runner.runBatch(candidates, 'run_unit_100');
    expect(run.paidProviderCalls).toBe(0);
    expect(run.costUsd).toBe(0);
    expect(run.counts.totalCandidates).toBe(100);
    expect(run.counts.uniqueActivePostings).toBe(65);
    expect(run.counts.duplicateMergedCount).toBe(10);
    expect(run.counts.expiredCount).toBe(10);
    expect(run.counts.blockedCount).toBe(12);
    expect(run.counts.missingCount).toBe(3);

    const p01 = evaluateP01(run, registry, truths);
    expect(p01.totalQueries).toBe(5);
    expect(p01.totalUniqueActiveYield).toBe(65);
    expect(p01.overallRelevanceRate).toBe(1);
    expect(p01.costUsd).toBe(0);

    const p02 = evaluateP02(run, truths);
    expect(p02.totalCorpusUrls).toBe(100);
    expect(p02.eligibleCount).toBe(85);
    expect(p02.eligibleReadRate).toBeGreaterThanOrEqual(0.8);
    expect(p02.annotatedFieldAccuracy).toBeGreaterThanOrEqual(0.9);
    expect(p02.provenanceRate).toBe(1);
    expect(p02.fabricatedJdCount).toBe(0);
  });
});
