import {
  DiscoveryQuerySchema,
  JobDiscoveryError,
  JobSourceConfigSchema,
  type DiscoveryQuery,
  type JobSourceConfig,
} from './types.js';

/**
 * Frozen 5-role/location Vietnamese IT query matrix for S00-07 P01.
 */
export const FROZEN_VN_IT_QUERY_MATRIX: readonly DiscoveryQuery[] = [
  {
    queryId: 'q-be-hcm',
    roleGroup: 'Backend Engineer (Node.js / TypeScript)',
    location: 'Hồ Chí Minh',
    keywords: ['backend', 'node.js', 'typescript', 'nestjs', 'postgresql'],
    expectedRelevanceKeywords: ['backend', 'node', 'typescript', 'api', 'hồ chí minh'],
  },
  {
    queryId: 'q-fe-hn',
    roleGroup: 'Frontend Engineer (React / Flutter)',
    location: 'Hà Nội',
    keywords: ['frontend', 'react', 'flutter', 'typescript', 'ui'],
    expectedRelevanceKeywords: ['frontend', 'react', 'flutter', 'web', 'hà nội'],
  },
  {
    queryId: 'q-da-dn',
    roleGroup: 'Data Analyst / BI',
    location: 'Đà Nẵng',
    keywords: ['data analyst', 'sql', 'bi', 'python', 'dashboard'],
    expectedRelevanceKeywords: ['data', 'sql', 'bi', 'analytics', 'đà nẵng'],
  },
  {
    queryId: 'q-qa-hcm',
    roleGroup: 'QA Automation Engineer',
    location: 'Hồ Chí Minh',
    keywords: ['qa', 'automation', 'playwright', 'vitest', 'testing'],
    expectedRelevanceKeywords: ['qa', 'test', 'automation', 'playwright', 'hồ chí minh'],
  },
  {
    queryId: 'q-devops-hn',
    roleGroup: 'DevOps / SRE Engineer',
    location: 'Hà Nội',
    keywords: ['devops', 'sre', 'docker', 'kubernetes', 'ci/cd'],
    expectedRelevanceKeywords: ['devops', 'sre', 'docker', 'kubernetes', 'hà nội'],
  },
] as const;

export const DEFAULT_SYNTHETIC_JOB_SOURCES: readonly JobSourceConfig[] = [
  {
    sourceKey: 'synth_ats_jsonld',
    displayName: 'Synthetic ATS JSON-LD Feed',
    rightsStatus: 'permitted',
    fetchMode: 'json_ld',
    allowedFields: ['title', 'company', 'location', 'salaryText', 'employmentType', 'postedAt', 'validThrough', 'description'],
    maxPagesPerRun: 50,
    maxCostUsd: 0,
    paidProviderCallsAllowed: 0,
    termsNote: 'Synthetic local fixture source permitting JSON-LD JobPosting extraction.',
  },
  {
    sourceKey: 'synth_board_semantic',
    displayName: 'Synthetic IT Board Semantic HTML',
    rightsStatus: 'permitted',
    fetchMode: 'semantic_html',
    allowedFields: ['title', 'company', 'location', 'salaryText', 'employmentType', 'postedAt', 'validThrough', 'description'],
    maxPagesPerRun: 50,
    maxCostUsd: 0,
    paidProviderCallsAllowed: 0,
    termsNote: 'Synthetic local fixture source permitting deterministic semantic HTML extraction.',
  },
  {
    sourceKey: 'synth_js_spa',
    displayName: 'Synthetic JS-Rendered Career Portal',
    rightsStatus: 'permitted',
    fetchMode: 'sandbox_browser',
    allowedFields: ['title', 'company', 'location', 'salaryText', 'employmentType', 'postedAt', 'validThrough', 'description'],
    maxPagesPerRun: 30,
    maxCostUsd: 0,
    paidProviderCallsAllowed: 0,
    termsNote: 'Synthetic local fixture source permitting isolated discovery-sandbox Chromium rendering.',
  },
  {
    sourceKey: 'synth_blocked_board',
    displayName: 'Synthetic Disallowed / Anti-Bot Board',
    rightsStatus: 'blocked',
    fetchMode: 'semantic_html',
    allowedFields: ['none'],
    maxPagesPerRun: 0,
    maxCostUsd: 0,
    paidProviderCallsAllowed: 0,
    termsNote: 'Explicitly blocked source (robots/anti-bot); zero fetch or bypass permitted.',
  },
] as const;

export class SourceRightsRegistry {
  private readonly sources = new Map<string, JobSourceConfig>();
  private readonly queries = new Map<string, DiscoveryQuery>();

  constructor(
    sources: readonly JobSourceConfig[] = DEFAULT_SYNTHETIC_JOB_SOURCES,
    queries: readonly DiscoveryQuery[] = FROZEN_VN_IT_QUERY_MATRIX,
  ) {
    for (const src of sources) {
      const parsed = JobSourceConfigSchema.parse(src);
      this.sources.set(parsed.sourceKey, parsed);
    }
    for (const q of queries) {
      const parsed = DiscoveryQuerySchema.parse(q);
      this.queries.set(parsed.queryId, parsed);
    }
  }

  getSource(sourceKey: string): JobSourceConfig | undefined {
    return this.sources.get(sourceKey);
  }

  listSources(): JobSourceConfig[] {
    return [...this.sources.values()];
  }

  getQuery(queryId: string): DiscoveryQuery | undefined {
    return this.queries.get(queryId);
  }

  listQueries(): DiscoveryQuery[] {
    return [...this.queries.values()];
  }

  assertSourceApproved(sourceKey: string): JobSourceConfig {
    const source = this.sources.get(sourceKey);
    if (!source) {
      throw new JobDiscoveryError(
        'FORBIDDEN',
        `Unapproved discovery source "${sourceKey}" rejected fail-closed`,
        403,
        { sourceKey },
      );
    }
    if (source.rightsStatus !== 'permitted') {
      throw new JobDiscoveryError(
        'FORBIDDEN',
        `Discovery source "${sourceKey}" has rightsStatus=blocked`,
        403,
        { sourceKey, rightsStatus: source.rightsStatus },
      );
    }
    return source;
  }
}
