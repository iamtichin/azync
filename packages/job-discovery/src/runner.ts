import { randomUUID } from 'node:crypto';
import { GuardedDiscoveryFetcher, SandboxPolicyError } from '@azync/browser-sandbox';
import {
  computeContentHash,
  computeRawHash,
  detectBlockedResponse,
  extractJobPostingFromHtml,
  normalizeCanonicalUrl,
} from './extractor.js';
import { SourceRightsRegistry } from './registry.js';
import { sanitizeExtractedJob } from './sanitizer.js';
import {
  JobDiscoveryError,
  type DeduplicatedJobPosting,
  type DiscoveryCandidateInput,
  type DiscoveryObservationResult,
  type DiscoveryRunOutput,
  type JobSourceConfig,
} from './types.js';

function safeNormalizeCanonicalUrl(rawUrl: string): string {
  try {
    return normalizeCanonicalUrl(rawUrl);
  } catch {
    return rawUrl;
  }
}

export interface BrowserHtmlFetchResult {
  status: number;
  headers: Headers;
  html: string;
  finalUrl: string;
}

export type BrowserHtmlFetcher = (url: string) => Promise<BrowserHtmlFetchResult>;

export interface JobDiscoveryRunnerOptions {
  registry?: SourceRightsRegistry;
  fetcher?: GuardedDiscoveryFetcher;
  browserFetcher?: BrowserHtmlFetcher;
  authorizedFixtureAllowlist?: string[];
  now?: () => Date;
  maxTotalRequestsPerRun?: number;
}

/**
 * Executes rights-enforced, SSRF-guarded job discovery extraction,
 * provenance tracking, untrusted sanitization, and deduplication.
 */
export class JobDiscoveryRunner {
  private readonly registry: SourceRightsRegistry;
  private readonly fetcher: GuardedDiscoveryFetcher;
  private readonly browserFetcher: BrowserHtmlFetcher | undefined;
  private readonly now: () => Date;
  private readonly maxTotalRequestsPerRun: number;

  constructor(options: JobDiscoveryRunnerOptions = {}) {
    this.registry = options.registry ?? new SourceRightsRegistry();
    this.fetcher =
      options.fetcher ??
      new GuardedDiscoveryFetcher({
        authorizedFixtureAllowlist: options.authorizedFixtureAllowlist,
      });
    this.browserFetcher = options.browserFetcher;
    this.now = options.now ?? (() => new Date());
    this.maxTotalRequestsPerRun = options.maxTotalRequestsPerRun ?? 200;
  }

  async runBatch(
    candidates: readonly DiscoveryCandidateInput[],
    runId = `run_${randomUUID()}`,
  ): Promise<DiscoveryRunOutput> {
    const startedAt = this.now().toISOString();
    const perSourceUsage = new Map<string, number>();
    const observations: DiscoveryObservationResult[] = [];
    const postingByCanonical = new Map<string, DeduplicatedJobPosting>();
    const canonicalByContentHash = new Map<string, string>();
    let totalRequests = 0;

    for (const candidate of candidates) {
      const source = this.registry.getQuery(candidate.queryId)
        ? this.registry.getSource(candidate.sourceKey)
        : undefined;

      if (!this.registry.getQuery(candidate.queryId)) {
        throw new JobDiscoveryError(
          'VALIDATION_FAILED',
          `Unknown discovery queryId "${candidate.queryId}"`,
          400,
          { queryId: candidate.queryId },
        );
      }

      if (!source) {
        throw new JobDiscoveryError(
          'FORBIDDEN',
          `Unapproved discovery source "${candidate.sourceKey}" rejected fail-closed`,
          403,
          { sourceKey: candidate.sourceKey },
        );
      }

      if (source.rightsStatus === 'blocked') {
        observations.push({
          observationId: `obs_${randomUUID()}`,
          candidateId: candidate.candidateId,
          queryId: candidate.queryId,
          sourceKey: candidate.sourceKey,
          fetchedUrl: candidate.url,
          canonicalUrl: safeNormalizeCanonicalUrl(candidate.url),
          fetchedAt: this.now().toISOString(),
          rawHash: computeRawHash(`BLOCKED_SOURCE:${candidate.sourceKey}:${candidate.url}`),
          fetchMode: source.fetchMode,
          outcome: 'blocked',
          blockedReason: 'source_rights_blocked',
          errorCode: 'SOURCE_RIGHTS_BLOCKED',
          posting: null,
        });
        continue;
      }

      totalRequests += 1;
      if (totalRequests > this.maxTotalRequestsPerRun) {
        throw new JobDiscoveryError(
          'QUOTA_EXCEEDED',
          `Run request budget exceeded (max=${this.maxTotalRequestsPerRun})`,
          429,
          { maxTotalRequestsPerRun: this.maxTotalRequestsPerRun },
        );
      }

      const usedForSource = (perSourceUsage.get(source.sourceKey) ?? 0) + 1;
      if (usedForSource > source.maxPagesPerRun) {
        throw new JobDiscoveryError(
          'QUOTA_EXCEEDED',
          `Source "${source.sourceKey}" budget exceeded (maxPagesPerRun=${source.maxPagesPerRun})`,
          429,
          { sourceKey: source.sourceKey, maxPagesPerRun: source.maxPagesPerRun },
        );
      }
      perSourceUsage.set(source.sourceKey, usedForSource);

      const obs = await this.processCandidate(candidate, source);
      observations.push(obs);

      if (obs.posting && (obs.outcome === 'active' || obs.outcome === 'expired')) {
        const p = obs.posting;
        const existingCanonical =
          postingByCanonical.has(p.canonicalUrl)
            ? p.canonicalUrl
            : canonicalByContentHash.get(`${p.status}:${p.contentHash}`);

        if (existingCanonical && postingByCanonical.has(existingCanonical)) {
          const existing = postingByCanonical.get(existingCanonical)!;
          existing.mergedFromCount += 1;
          existing.observationIds.push(obs.observationId);
          if (!existing.sourceKeys.includes(obs.sourceKey)) {
            existing.sourceKeys.push(obs.sourceKey);
          }
          existing.lastSeenAt = obs.fetchedAt;
          for (const dir of p.quarantinedDirectives) {
            if (!existing.quarantinedDirectives.includes(dir)) {
              existing.quarantinedDirectives.push(dir);
            }
          }
        } else {
          postingByCanonical.set(p.canonicalUrl, {
            postingId: p.postingId,
            canonicalUrl: p.canonicalUrl,
            contentHash: p.contentHash,
            primarySourceKey: obs.sourceKey,
            sourceKeys: [obs.sourceKey],
            observationIds: [obs.observationId],
            mergedFromCount: 1,
            status: p.status,
            title: p.title,
            company: p.company,
            location: p.location,
            salaryText: p.salaryText,
            employmentType: p.employmentType,
            postedAt: p.postedAt,
            validThrough: p.validThrough,
            description: p.description,
            quarantinedDirectives: [...p.quarantinedDirectives],
            firstSeenAt: obs.fetchedAt,
            lastSeenAt: obs.fetchedAt,
          });
          canonicalByContentHash.set(`${p.status}:${p.contentHash}`, p.canonicalUrl);
        }
      }
    }

    const postings = [...postingByCanonical.values()];
    const activeObservations = observations.filter((o) => o.outcome === 'active').length;
    const uniqueActivePostings = postings.filter((p) => p.status === 'active').length;
    const duplicateMergedCount = observations.filter(
      (o) => o.outcome === 'active',
    ).length - uniqueActivePostings;

    return {
      runId,
      startedAt,
      completedAt: this.now().toISOString(),
      paidProviderCalls: 0,
      costUsd: 0,
      observations,
      postings,
      counts: {
        totalCandidates: candidates.length,
        activeObservations,
        uniqueActivePostings,
        duplicateMergedCount: Math.max(0, duplicateMergedCount),
        expiredCount: observations.filter((o) => o.outcome === 'expired').length,
        blockedCount: observations.filter((o) => o.outcome === 'blocked').length,
        missingCount: observations.filter((o) => o.outcome === 'missing').length,
        errorCount: observations.filter((o) => o.outcome === 'error').length,
      },
    };
  }

  private async processCandidate(
    candidate: DiscoveryCandidateInput,
    source: JobSourceConfig,
  ): Promise<DiscoveryObservationResult> {
    const { fetchMode } = source;
    const observationId = `obs_${randomUUID()}`;
    const fetchedAt = this.now().toISOString();

    let status: number;
    let headers: Headers;
    let html: string;
    let finalUrl: string;
    let rawHash: string;

    try {
      if (fetchMode === 'sandbox_browser') {
        if (!this.browserFetcher) {
          throw new JobDiscoveryError(
            'PROVIDER_UNAVAILABLE',
            `Browser discovery fetcher is required for source "${candidate.sourceKey}"`,
            503,
            { sourceKey: candidate.sourceKey },
          );
        }
        const rendered = await this.browserFetcher(candidate.url);
        status = rendered.status;
        headers = rendered.headers;
        html = rendered.html;
        finalUrl = rendered.finalUrl;
        rawHash = computeRawHash(html);
      } else {
        const res = await this.fetcher.fetch(candidate.url);
        status = res.status;
        headers = res.headers;
        html = res.body.toString('utf8');
        finalUrl = res.finalUrl;
        rawHash = computeRawHash(res.body);
      }
    } catch (err) {
      if (err instanceof SandboxPolicyError) {
        return {
          observationId,
          candidateId: candidate.candidateId,
          queryId: candidate.queryId,
          sourceKey: candidate.sourceKey,
          fetchedUrl: candidate.url,
          canonicalUrl: safeNormalizeCanonicalUrl(candidate.url),
          fetchedAt,
          rawHash: computeRawHash(`SSRF_BLOCKED:${err.code}:${candidate.url}`),
          fetchMode,
          outcome: 'blocked',
          blockedReason: 'ssrf_blocked',
          errorCode: err.code,
          posting: null,
        };
      }
      if (err instanceof JobDiscoveryError) {
        throw err;
      }
      return {
        observationId,
        candidateId: candidate.candidateId,
        queryId: candidate.queryId,
        sourceKey: candidate.sourceKey,
        fetchedUrl: candidate.url,
        canonicalUrl: normalizeCanonicalUrl(candidate.url),
        fetchedAt,
        rawHash: computeRawHash(`FETCH_ERROR:${candidate.url}`),
        fetchMode,
        outcome: 'error',
        blockedReason: null,
        errorCode: 'FETCH_ERROR',
        posting: null,
      };
    }

    const blockedReason = detectBlockedResponse({ status, headers, html });
    if (blockedReason) {
      return {
        observationId,
        candidateId: candidate.candidateId,
        queryId: candidate.queryId,
        sourceKey: candidate.sourceKey,
        fetchedUrl: candidate.url,
        canonicalUrl: safeNormalizeCanonicalUrl(finalUrl),
        fetchedAt,
        rawHash,
        fetchMode,
        outcome: 'blocked',
        blockedReason,
        errorCode: blockedReason.toUpperCase(),
        posting: null,
      };
    }

    if (status === 404 || status === 410 || status >= 500) {
      return {
        observationId,
        candidateId: candidate.candidateId,
        queryId: candidate.queryId,
        sourceKey: candidate.sourceKey,
        fetchedUrl: candidate.url,
        canonicalUrl: safeNormalizeCanonicalUrl(finalUrl),
        fetchedAt,
        rawHash,
        fetchMode,
        outcome: status >= 500 ? 'error' : 'missing',
        blockedReason: null,
        errorCode: `HTTP_${status}`,
        posting: null,
      };
    }

    const extracted = extractJobPostingFromHtml(html, finalUrl, this.now());
    if (!extracted) {
      return {
        observationId,
        candidateId: candidate.candidateId,
        queryId: candidate.queryId,
        sourceKey: candidate.sourceKey,
        fetchedUrl: candidate.url,
        canonicalUrl: safeNormalizeCanonicalUrl(finalUrl),
        fetchedAt,
        rawHash,
        fetchMode,
        outcome: 'missing',
        blockedReason: null,
        errorCode: 'NO_JOB_POSTING_EXTRACTED',
        posting: null,
      };
    }

    const sanitized = sanitizeExtractedJob(extracted);
    const allowed = new Set(source.allowedFields);
    const title = allowed.has('title') ? sanitized.title : '';
    const company = allowed.has('company') ? sanitized.company : '';
    const location = allowed.has('location') ? sanitized.location : '';
    const description = allowed.has('description') ? sanitized.description : '';
    const salaryText = allowed.has('salaryText') ? sanitized.salaryText : null;
    const employmentType = allowed.has('employmentType') ? sanitized.employmentType : null;
    const postedAt = allowed.has('postedAt') ? extracted.postedAt : null;
    const validThrough = allowed.has('validThrough') ? extracted.validThrough : null;

    const contentHash = computeContentHash({
      title,
      company,
      location,
      description,
    });

    return {
      observationId,
      candidateId: candidate.candidateId,
      queryId: candidate.queryId,
      sourceKey: candidate.sourceKey,
      fetchedUrl: candidate.url,
      canonicalUrl: extracted.canonicalUrl,
      fetchedAt,
      rawHash,
      fetchMode,
      outcome: extracted.status,
      blockedReason: null,
      errorCode: null,
      posting: {
        ...sanitized,
        title,
        company,
        location,
        salaryText,
        employmentType,
        description,
        postingId: `job_${randomUUID()}`,
        canonicalUrl: extracted.canonicalUrl,
        contentHash,
        postedAt,
        validThrough,
        status: extracted.status,
        extractionMethod: extracted.extractionMethod,
      },
    };
  }
}
