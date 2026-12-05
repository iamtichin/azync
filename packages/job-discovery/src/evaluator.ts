import type { SourceRightsRegistry } from './registry.js';
import type { DiscoveryRunOutput, ObservationOutcome } from './types.js';

export interface AnnotatedCandidateTruth {
  candidateId: string;
  queryId: string;
  sourceKey: string;
  eligibleForRead: boolean;
  expectedOutcome: ObservationOutcome;
  relevantToQuery: boolean;
  expectedFields?: {
    title: string;
    company: string;
    location: string;
    salaryText: string | null;
    status: 'active' | 'expired';
  };
}

export interface P01QueryEvaluation {
  queryId: string;
  roleGroup: string;
  location: string;
  totalCandidates: number;
  uniqueActiveYield: number;
  relevantActiveCount: number;
  relevanceRate: number;
  perSourceActiveYield: Record<string, number>;
  costUsd: 0;
}

export interface P01EvaluationSummary {
  totalQueries: number;
  totalCandidates: number;
  totalUniqueActiveYield: number;
  overallRelevanceRate: number;
  perSourceActiveYield: Record<string, number>;
  paidProviderCalls: 0;
  costUsd: 0;
  queries: P01QueryEvaluation[];
}

export interface P02EvaluationSummary {
  totalCorpusUrls: number;
  eligibleCount: number;
  eligibleReadCount: number;
  eligibleReadRate: number;
  annotatedFieldChecks: number;
  annotatedFieldMatches: number;
  annotatedFieldAccuracy: number;
  provenanceCompleteCount: number;
  provenanceRate: number;
  fabricatedJdCount: number;
  activeObservations: number;
  uniqueActivePostings: number;
  duplicateMergedCount: number;
  expiredCount: number;
  blockedCount: number;
  missingCount: number;
  errorCount: number;
}

function normalizeCompare(value: string | null | undefined): string {
  return (value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function evaluateP01(
  run: DiscoveryRunOutput,
  registry: SourceRightsRegistry,
  truths: readonly AnnotatedCandidateTruth[],
): P01EvaluationSummary {
  const truthByCandidate = new Map(truths.map((t) => [t.candidateId, t]));
  const queries: P01QueryEvaluation[] = [];
  const overallPerSource: Record<string, number> = {};

  for (const query of registry.listQueries()) {
    const qObs = run.observations.filter((o) => o.queryId === query.queryId);
    const activePostingsByCanonical = new Map<string, { sourceKey: string; relevant: boolean }>();
    const seenContentHashes = new Set<string>();

    for (const obs of qObs) {
      if (obs.outcome !== 'active' || !obs.posting) continue;
      if (
        activePostingsByCanonical.has(obs.posting.canonicalUrl) ||
        seenContentHashes.has(obs.posting.contentHash)
      ) {
        continue;
      }
      seenContentHashes.add(obs.posting.contentHash);

      const truth = truthByCandidate.get(obs.candidateId);
      const textBlob = `${obs.posting.title} ${obs.posting.location} ${obs.posting.description}`.toLowerCase();
      const keywordHit = query.expectedRelevanceKeywords.some((kw) =>
        textBlob.includes(kw.toLowerCase()),
      );
      const relevant = truth ? truth.relevantToQuery && keywordHit : keywordHit;
      activePostingsByCanonical.set(obs.posting.canonicalUrl, { sourceKey: obs.sourceKey, relevant });
    }

    const perSourceActiveYield: Record<string, number> = {};
    let relevantActiveCount = 0;
    for (const item of activePostingsByCanonical.values()) {
      perSourceActiveYield[item.sourceKey] = (perSourceActiveYield[item.sourceKey] ?? 0) + 1;
      overallPerSource[item.sourceKey] = (overallPerSource[item.sourceKey] ?? 0) + 1;
      if (item.relevant) relevantActiveCount += 1;
    }

    const uniqueActiveYield = activePostingsByCanonical.size;
    queries.push({
      queryId: query.queryId,
      roleGroup: query.roleGroup,
      location: query.location,
      totalCandidates: qObs.length,
      uniqueActiveYield,
      relevantActiveCount,
      relevanceRate: uniqueActiveYield > 0 ? relevantActiveCount / uniqueActiveYield : 0,
      perSourceActiveYield,
      costUsd: 0,
    });
  }

  const totalUniqueActiveYield = queries.reduce((sum, q) => sum + q.uniqueActiveYield, 0);
  const totalRelevant = queries.reduce((sum, q) => sum + q.relevantActiveCount, 0);

  return {
    totalQueries: queries.length,
    totalCandidates: run.counts.totalCandidates,
    totalUniqueActiveYield,
    overallRelevanceRate: totalUniqueActiveYield > 0 ? totalRelevant / totalUniqueActiveYield : 0,
    perSourceActiveYield: overallPerSource,
    paidProviderCalls: 0,
    costUsd: 0,
    queries,
  };
}

export function evaluateP02(
  run: DiscoveryRunOutput,
  truths: readonly AnnotatedCandidateTruth[],
): P02EvaluationSummary {
  const obsByCandidate = new Map(run.observations.map((o) => [o.candidateId, o]));
  let eligibleCount = 0;
  let eligibleReadCount = 0;
  let annotatedFieldChecks = 0;
  let annotatedFieldMatches = 0;
  let provenanceCompleteCount = 0;
  let fabricatedJdCount = 0;

  for (const truth of truths) {
    const obs = obsByCandidate.get(truth.candidateId);
    if (!obs) continue;

    if (
      obs.sourceKey.length > 0 &&
      obs.fetchedAt.length > 0 &&
      obs.canonicalUrl.length > 0 &&
      obs.rawHash.length === 64
    ) {
      provenanceCompleteCount += 1;
    }

    if (
      (truth.expectedOutcome === 'blocked' || truth.expectedOutcome === 'missing') &&
      obs.posting !== null
    ) {
      fabricatedJdCount += 1;
    }

    if (truth.eligibleForRead) {
      eligibleCount += 1;
      if (obs.posting && (obs.outcome === 'active' || obs.outcome === 'expired')) {
        eligibleReadCount += 1;

        if (truth.expectedFields) {
          const pairs: Array<[string | null, string | null]> = [
            [obs.posting.title, truth.expectedFields.title],
            [obs.posting.company, truth.expectedFields.company],
            [obs.posting.location, truth.expectedFields.location],
            [obs.posting.salaryText, truth.expectedFields.salaryText],
            [obs.posting.status, truth.expectedFields.status],
          ];
          for (const [actualVal, expectedVal] of pairs) {
            annotatedFieldChecks += 1;
            if (normalizeCompare(actualVal) === normalizeCompare(expectedVal)) {
              annotatedFieldMatches += 1;
            }
          }
        }
      }
    }
  }

  return {
    totalCorpusUrls: truths.length,
    eligibleCount,
    eligibleReadCount,
    eligibleReadRate: eligibleCount > 0 ? eligibleReadCount / eligibleCount : 0,
    annotatedFieldChecks,
    annotatedFieldMatches,
    annotatedFieldAccuracy:
      annotatedFieldChecks > 0 ? annotatedFieldMatches / annotatedFieldChecks : 0,
    provenanceCompleteCount,
    provenanceRate: truths.length > 0 ? provenanceCompleteCount / truths.length : 0,
    fabricatedJdCount,
    activeObservations: run.counts.activeObservations,
    uniqueActivePostings: run.counts.uniqueActivePostings,
    duplicateMergedCount: run.counts.duplicateMergedCount,
    expiredCount: run.counts.expiredCount,
    blockedCount: run.counts.blockedCount,
    missingCount: run.counts.missingCount,
    errorCount: run.counts.errorCount,
  };
}
