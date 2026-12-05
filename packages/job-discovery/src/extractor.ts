import { createHash } from 'node:crypto';
import { stripHtmlToText } from './sanitizer.js';
import type { BlockedReason, ExtractedJobFields, JobPostingStatus } from './types.js';

const TRACKING_PARAM_PREFIXES = ['utm_', 'fbclid', 'gclid', 'ref', 'source_ref', 'mc_'];

/**
 * Normalizes a job URL for canonical deduplication (lowercased host,
 * stripped tracking query params, normalized trailing slash, no hash).
 * Rejects non-http(s) schemes.
 */
export function normalizeCanonicalUrl(rawUrl: string, baseUrl?: string): string {
  const parsed = baseUrl ? new URL(rawUrl, baseUrl) : new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL scheme "${parsed.protocol}"`);
  }
  parsed.hash = '';
  parsed.hostname = parsed.hostname.toLowerCase();

  const keptParams: Array<[string, string]> = [];
  for (const [key, value] of parsed.searchParams.entries()) {
    const lower = key.toLowerCase();
    if (TRACKING_PARAM_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
      continue;
    }
    keptParams.push([key, value]);
  }
  keptParams.sort(([a], [b]) => a.localeCompare(b));
  parsed.search = '';
  for (const [key, value] of keptParams) {
    parsed.searchParams.append(key, value);
  }

  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }
  return parsed.toString();
}

export function computeRawHash(rawBody: Buffer | string): string {
  return createHash('sha256').update(rawBody).digest('hex');
}

export function computeContentHash(fields: {
  title: string;
  company: string;
  location: string;
  description: string;
}): string {
  const normalized = [fields.title, fields.company, fields.location, fields.description]
    .map((part) => part.trim().toLowerCase().replace(/\s+/g, ' '))
    .join('|');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function resolveCanonicalUrl(rawCanonical: string | null | undefined, fetchedUrl: string): string {
  const fallback = normalizeCanonicalUrl(fetchedUrl);
  if (!rawCanonical) return fallback;
  try {
    return normalizeCanonicalUrl(rawCanonical, fetchedUrl);
  } catch {
    return fallback;
  }
}

function getTagAttribute(tag: string, attrName: string): string | null {
  const regex = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`, 'i');
  const match = tag.match(regex);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function extractBalancedElementInnerHtml(html: string, openRegex: RegExp): string | null {
  const openMatch = openRegex.exec(html);
  if (!openMatch || !openMatch[1]) return null;
  const tagName = openMatch[1];
  const startIdx = openMatch.index + openMatch[0].length;
  if (openMatch[0].endsWith('/>')) return '';

  const tagTokenRegex = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
  tagTokenRegex.lastIndex = startIdx;
  let depth = 1;
  let token: RegExpExecArray | null;
  while ((token = tagTokenRegex.exec(html)) !== null) {
    if (token[1]) {
      depth -= 1;
      if (depth === 0) {
        return html.slice(startIdx, token.index);
      }
    } else if (!token[0].endsWith('/>')) {
      depth += 1;
    }
  }
  return html.slice(startIdx);
}

/**
 * Detects blocked responses (HTTP 403/429/451, robots disallow, CAPTCHA/Turnstile, paywall)
 * without attempting any bypass.
 */
export function detectBlockedResponse(params: {
  status: number;
  headers: Headers;
  html: string;
}): BlockedReason | null {
  const { status, headers, html } = params;
  const xRobots = headers.get('x-robots-tag')?.toLowerCase() ?? '';
  if (xRobots.includes('noindex') || xRobots.includes('nofollow') || xRobots.includes('none')) {
    return 'robots_disallowed';
  }

  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    if (getTagAttribute(tag, 'name')?.trim().toLowerCase() === 'robots') {
      const content = (getTagAttribute(tag, 'content') ?? '').toLowerCase();
      if (content.includes('noindex') || content.includes('nofollow') || content.includes('disallow')) {
        return 'robots_disallowed';
      }
    }
  }

  const lowerHtml = html.toLowerCase();
  if (
    lowerHtml.includes('cf-turnstile') ||
    lowerHtml.includes('g-recaptcha') ||
    lowerHtml.includes('h-captcha') ||
    lowerHtml.includes('verify you are human') ||
    lowerHtml.includes('data-captcha="true"')
  ) {
    return 'captcha_challenge';
  }

  if (
    lowerHtml.includes('data-paywall="true"') ||
    lowerHtml.includes('subscribe to view full job') ||
    lowerHtml.includes('dang ky goi tra phi de xem')
  ) {
    return 'paywall';
  }

  if (status === 403 || status === 429 || status === 451) {
    return 'http_403';
  }

  return null;
}

function isExpiredDate(validThrough: string | null, now: Date): boolean {
  if (!validThrough) return false;
  const parsed = Date.parse(validThrough);
  if (Number.isNaN(parsed)) return false;
  return parsed < now.getTime();
}

function detectExplicitExpiredHtml(html: string): boolean {
  return (
    /data-job-status=["']expired["']/i.test(html) ||
    /class=["'][^"']*\bjob-expired\b[^"']*["']/i.test(html) ||
    /tin tuyển dụng đã hết hạn|hết hạn ứng tuyển|position closed|job posting expired/i.test(html)
  );
}

function asNonEmptyString(val: unknown): string | null {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function extractLocationFromJsonLd(jobLocation: unknown): string | null {
  if (!jobLocation) return null;
  if (typeof jobLocation === 'string') return asNonEmptyString(jobLocation);
  if (Array.isArray(jobLocation)) {
    const parts = jobLocation
      .map((item) => extractLocationFromJsonLd(item))
      .filter((item): item is string => Boolean(item));
    return parts.length > 0 ? parts.join(', ') : null;
  }
  if (typeof jobLocation === 'object') {
    const obj = jobLocation as Record<string, unknown>;
    if (obj.address && typeof obj.address === 'object') {
      const addr = obj.address as Record<string, unknown>;
      const locality = asNonEmptyString(addr.addressLocality);
      const region = asNonEmptyString(addr.addressRegion);
      const country = asNonEmptyString(addr.addressCountry);
      const joined = [locality, region, country].filter(Boolean).join(', ');
      if (joined) return joined;
    }
    return asNonEmptyString(obj.name);
  }
  return null;
}

function extractSalaryFromJsonLd(baseSalary: unknown): string | null {
  if (!baseSalary) return null;
  if (typeof baseSalary === 'string') return asNonEmptyString(baseSalary);
  if (typeof baseSalary === 'object') {
    const obj = baseSalary as Record<string, unknown>;
    const currency = asNonEmptyString(obj.currency) ?? 'VND';
    const val = obj.value;
    if (val && typeof val === 'object') {
      const vObj = val as Record<string, unknown>;
      const min = vObj.minValue;
      const max = vObj.maxValue;
      const exact = vObj.value;
      if (min !== undefined && max !== undefined) {
        return `${String(min)}-${String(max)} ${currency}`;
      }
      if (exact !== undefined) {
        return `${String(exact)} ${currency}`;
      }
    }
    return asNonEmptyString(obj.text);
  }
  return null;
}

function findJobPostingNode(node: unknown): Record<string, unknown> | null {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findJobPostingNode(item);
      if (found) return found;
    }
    return null;
  }
  const record = node as Record<string, unknown>;
  const typeVal = record['@type'];
  const isJobPosting =
    typeVal === 'JobPosting' ||
    (Array.isArray(typeVal) && typeVal.includes('JobPosting'));
  if (isJobPosting) return record;
  if (Array.isArray(record['@graph'])) {
    return findJobPostingNode(record['@graph']);
  }
  return null;
}

/**
 * Extracts a JobPosting from `<script type="application/ld+json">` blocks.
 */
export function extractJsonLdJobPosting(
  html: string,
  fetchedUrl: string,
  now = new Date(),
): ExtractedJobFields | null {
  const scriptRegex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const rawJson = match[1]?.trim();
    if (!rawJson) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      continue;
    }
    const jp = findJobPostingNode(parsed);
    if (!jp) continue;

    const title = asNonEmptyString(jp.title);
    const org =
      jp.hiringOrganization && typeof jp.hiringOrganization === 'object'
        ? asNonEmptyString((jp.hiringOrganization as Record<string, unknown>).name)
        : asNonEmptyString(jp.hiringOrganization);
    const location = extractLocationFromJsonLd(jp.jobLocation);
    const description = asNonEmptyString(jp.description);
    if (!title || !org || !location || !description) {
      continue;
    }

    const postedAt = asNonEmptyString(jp.datePosted);
    const validThrough = asNonEmptyString(jp.validThrough);
    const canonicalUrl = resolveCanonicalUrl(asNonEmptyString(jp.url), fetchedUrl);
    const explicitExpired =
      jp.jobStatus === 'EXPIRED' ||
      detectExplicitExpiredHtml(html) ||
      isExpiredDate(validThrough, now);
    const status: JobPostingStatus = explicitExpired ? 'expired' : 'active';

    return {
      title: stripHtmlToText(title),
      company: stripHtmlToText(org),
      location: stripHtmlToText(location),
      salaryText: extractSalaryFromJsonLd(jp.baseSalary),
      employmentType: asNonEmptyString(jp.employmentType),
      postedAt,
      validThrough,
      description,
      canonicalUrl,
      status,
      extractionMethod: 'json_ld',
    };
  }
  return null;
}

function matchItemProp(html: string, prop: string): string | null {
  const innerHtml = extractBalancedElementInnerHtml(
    html,
    new RegExp(`<([a-z0-9]+)\\b[^>]*\\bitemprop=["']${prop}["'][^>]*>`, 'i'),
  );
  if (innerHtml) {
    const text = stripHtmlToText(innerHtml);
    if (text) return text;
  }
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    if (getTagAttribute(tag, 'itemprop')?.trim().toLowerCase() === prop.toLowerCase()) {
      const content = getTagAttribute(tag, 'content');
      if (content) {
        const text = stripHtmlToText(content);
        if (text) return text;
      }
    }
  }
  return null;
}

function matchDataAttr(html: string, attrName: string): string | null {
  const regex = new RegExp(`data-${attrName}=["']([^"']*)["']`, 'i');
  const m = html.match(regex);
  return m?.[1] ? stripHtmlToText(m[1]) : null;
}

/**
 * Deterministic semantic HTML extractor using microdata (`itemprop`), `data-job-*`
 * attributes, and `<link rel="canonical">` without third-party DOM parsers.
 */
export function extractSemanticHtmlJobPosting(
  html: string,
  fetchedUrl: string,
  now = new Date(),
): ExtractedJobFields | null {
  const title =
    matchItemProp(html, 'title') ??
    matchDataAttr(html, 'job-title') ??
    (() => {
      const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
      return h1?.[1] ? stripHtmlToText(h1[1]) : null;
    })();
  const company =
    matchItemProp(html, 'hiringOrganization') ?? matchDataAttr(html, 'job-company');
  const location =
    matchItemProp(html, 'jobLocation') ?? matchDataAttr(html, 'job-location');
  const description =
    matchItemProp(html, 'description') ??
    (() => {
      const descInner = extractBalancedElementInnerHtml(
        html,
        /<(div)\b[^>]*class=["'][^"']*\bjob-description\b[^"']*["'][^>]*>/i,
      );
      return descInner ? stripHtmlToText(descInner) : null;
    })();

  if (!title || !company || !location || !description) {
    return null;
  }

  const salaryText =
    matchItemProp(html, 'baseSalary') ?? matchDataAttr(html, 'job-salary');
  const employmentType =
    matchItemProp(html, 'employmentType') ?? matchDataAttr(html, 'job-type');
  const postedAt =
    matchItemProp(html, 'datePosted') ?? matchDataAttr(html, 'job-posted');
  const validThrough =
    matchItemProp(html, 'validThrough') ?? matchDataAttr(html, 'job-valid-through');

  let rawCanonical: string | null = null;
  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    const rel = getTagAttribute(tag, 'rel')?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes('canonical')) {
      const href = getTagAttribute(tag, 'href')?.trim();
      if (href) {
        rawCanonical = href;
        break;
      }
    }
  }
  const canonicalUrl = resolveCanonicalUrl(rawCanonical, fetchedUrl);
  const status: JobPostingStatus =
    detectExplicitExpiredHtml(html) || isExpiredDate(validThrough, now)
      ? 'expired'
      : 'active';

  return {
    title,
    company,
    location,
    salaryText,
    employmentType,
    postedAt,
    validThrough,
    description,
    canonicalUrl,
    status,
    extractionMethod: 'semantic_html',
  };
}

/**
 * Attempts JSON-LD JobPosting extraction first, then deterministic semantic HTML.
 */
export function extractJobPostingFromHtml(
  html: string,
  fetchedUrl: string,
  now = new Date(),
): ExtractedJobFields | null {
  return (
    extractJsonLdJobPosting(html, fetchedUrl, now) ??
    extractSemanticHtmlJobPosting(html, fetchedUrl, now)
  );
}
