import { redactSensitiveString } from '@azync/security';

export const ALLOWED_METRIC_LABELS = [
  'service',
  'route_group',
  'method',
  'status_class',
  'outcome',
  'queue',
  'alert_name',
  'severity',
] as const;

export type AllowedMetricLabelKey = (typeof ALLOWED_METRIC_LABELS)[number];
const ALLOWED_LABEL_SET: ReadonlySet<string> = new Set(ALLOWED_METRIC_LABELS);

const METRIC_NAME_RE = /^[a-zA-Z_:][a-zA-Z0-9_:]*$/;
const MAX_LABEL_VALUE_LEN = 64;
const MAX_SERIES_PER_METRIC = 256;
const MAX_LABEL_CACHE_SIZE = 512;

export type MetricLabels = Partial<Record<AllowedMetricLabelKey, string>>;

function sanitizeLabelValue(value: string): string {
  const redacted = redactSensitiveString(value).replace(/[\r\n"\\]/g, '_').trim();
  if (redacted.length === 0) return 'unknown';
  return redacted.slice(0, MAX_LABEL_VALUE_LEN);
}

/**
 * Filters out any high-cardinality or disallowed label keys (e.g. accountId, userId, jobId, email).
 */
export function sanitizeMetricLabels(
  labels: Record<string, string | undefined> = {},
): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const key of ALLOWED_METRIC_LABELS) {
    const raw = labels[key];
    if (typeof raw === 'string' && raw.length > 0 && ALLOWED_LABEL_SET.has(key)) {
      clean[key] = sanitizeLabelValue(raw);
    }
  }
  return clean;
}

function serializeLabelKey(labels: Record<string, string>): string {
  const keys = Object.keys(labels).sort();
  if (keys.length === 0) return '';
  return keys.map((k) => `${k}="${labels[k]}"`).join(',');
}

interface MetricDefinition {
  name: string;
  help: string;
  type: 'counter' | 'gauge';
  series: Map<string, number>;
}

interface HistogramSeries {
  buckets: number[];
  sum: number;
  count: number;
}

interface HistogramDefinition {
  name: string;
  help: string;
  leBuckets: number[];
  series: Map<string, HistogramSeries>;
}

interface CachedLabelResolution {
  labelKey: string;
  disallowedCount: number;
}

export class LowCardinalityMetricsRegistry {
  private readonly metrics = new Map<string, MetricDefinition>();
  private readonly histograms = new Map<string, HistogramDefinition>();
  private readonly labelCache = new Map<string, CachedLabelResolution>();
  private droppedHighCardinalityLabels = 0;

  private ensureMetric(name: string, help: string, type: 'counter' | 'gauge'): MetricDefinition {
    if (!METRIC_NAME_RE.test(name)) {
      throw new Error(`Invalid metric name: ${name}`);
    }
    if (this.histograms.has(name)) {
      throw new Error(`Metric ${name} already registered as histogram`);
    }
    const existing = this.metrics.get(name);
    if (existing) {
      if (existing.type !== type) {
        throw new Error(`Metric ${name} already registered as ${existing.type}`);
      }
      return existing;
    }
    const def: MetricDefinition = { name, help, type, series: new Map() };
    this.metrics.set(name, def);
    return def;
  }

  private countDisallowedLabels(labels: Record<string, string | undefined>): number {
    let dropped = 0;
    for (const key of Object.keys(labels)) {
      if (!ALLOWED_LABEL_SET.has(key)) {
        dropped += 1;
      }
    }
    return dropped;
  }

  private resolveSeriesKey(labels: Record<string, string | undefined>): string {
    const keys = Object.keys(labels);
    let rawKey = '';
    let cacheable = keys.length <= 12;

    if (cacheable) {
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i]!;
        const v = labels[k];
        if (
          k.includes('=') ||
          k.includes('|') ||
          (v !== undefined &&
            (typeof v !== 'string' ||
              v.length > MAX_LABEL_VALUE_LEN ||
              v.includes('|') ||
              v.includes('\0')))
        ) {
          cacheable = false;
          break;
        }
        rawKey += `${i > 0 ? '|' : ''}${k}=${v ?? ''}`;
        if (rawKey.length > 256) {
          cacheable = false;
          break;
        }
      }
    }

    if (cacheable) {
      const cached = this.labelCache.get(rawKey);
      if (cached) {
        this.droppedHighCardinalityLabels += cached.disallowedCount;
        return cached.labelKey;
      }
    }

    const disallowedCount = this.countDisallowedLabels(labels);
    this.droppedHighCardinalityLabels += disallowedCount;
    const labelKey = serializeLabelKey(sanitizeMetricLabels(labels));

    if (cacheable) {
      if (this.labelCache.size >= MAX_LABEL_CACHE_SIZE) {
        const oldestKey = this.labelCache.keys().next().value;
        if (oldestKey !== undefined) {
          this.labelCache.delete(oldestKey);
        }
      }
      this.labelCache.set(rawKey, { labelKey, disallowedCount });
    }

    return labelKey;
  }

  private canWriteSeries<T>(series: Map<string, T>, key: string): boolean {
    return series.has(key) || series.size < MAX_SERIES_PER_METRIC;
  }

  incCounter(
    name: string,
    help: string,
    labels: Record<string, string | undefined> = {},
    delta = 1,
  ): void {
    if (!Number.isFinite(delta) || delta < 0) return;
    const def = this.ensureMetric(name, help, 'counter');
    const key = this.resolveSeriesKey(labels);
    if (!this.canWriteSeries(def.series, key)) return;
    def.series.set(key, (def.series.get(key) ?? 0) + delta);
  }

  setGauge(
    name: string,
    help: string,
    value: number,
    labels: Record<string, string | undefined> = {},
  ): void {
    if (!Number.isFinite(value)) return;
    const def = this.ensureMetric(name, help, 'gauge');
    const key = this.resolveSeriesKey(labels);
    if (!this.canWriteSeries(def.series, key)) return;
    def.series.set(key, value);
  }

  observeHistogram(
    name: string,
    help: string,
    value: number,
    labels: Record<string, string | undefined> = {},
    leBuckets: number[] = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000],
  ): void {
    if (!METRIC_NAME_RE.test(name)) {
      throw new Error(`Invalid metric name: ${name}`);
    }
    const existingScalar = this.metrics.get(name);
    if (existingScalar) {
      throw new Error(`Metric ${name} already registered as ${existingScalar.type}`);
    }
    if (!Number.isFinite(value) || value < 0) return;

    let def = this.histograms.get(name);
    if (!def) {
      def = {
        name,
        help,
        leBuckets: [...leBuckets].sort((a, b) => a - b),
        series: new Map(),
      };
      this.histograms.set(name, def);
    }

    const key = this.resolveSeriesKey(labels);
    let entry = def.series.get(key);
    if (!entry) {
      if (!this.canWriteSeries(def.series, key)) return;
      entry = {
        buckets: new Array(def.leBuckets.length).fill(0),
        sum: 0,
        count: 0,
      };
      def.series.set(key, entry);
    }

    entry.count += 1;
    entry.sum += value;
    for (let i = 0; i < def.leBuckets.length; i++) {
      if (value <= def.leBuckets[i]!) {
        entry.buckets[i]! += 1;
      }
    }
  }

  getDroppedHighCardinalityLabels(): number {
    return this.droppedHighCardinalityLabels;
  }

  renderPrometheusText(): string {
    const lines: string[] = [];

    for (const def of this.metrics.values()) {
      lines.push(`# HELP ${def.name} ${def.help}`);
      lines.push(`# TYPE ${def.name} ${def.type}`);
      for (const [labelStr, val] of def.series.entries()) {
        const suffix = labelStr ? `{${labelStr}}` : '';
        lines.push(`${def.name}${suffix} ${val}`);
      }
    }

    for (const hist of this.histograms.values()) {
      lines.push(`# HELP ${hist.name} ${hist.help}`);
      lines.push(`# TYPE ${hist.name} histogram`);
      for (const [labelStr, entry] of hist.series.entries()) {
        const basePrefix = labelStr ? `${labelStr},` : '';
        for (let i = 0; i < hist.leBuckets.length; i++) {
          lines.push(`${hist.name}_bucket{${basePrefix}le="${hist.leBuckets[i]}"} ${entry.buckets[i]}`);
        }
        lines.push(`${hist.name}_bucket{${basePrefix}le="+Inf"} ${entry.count}`);
        const suffix = labelStr ? `{${labelStr}}` : '';
        lines.push(`${hist.name}_sum${suffix} ${entry.sum}`);
        lines.push(`${hist.name}_count${suffix} ${entry.count}`);
      }
    }

    return lines.length > 0 ? `${lines.join('\n')}\n` : '';
  }

  getSnapshot(): Record<string, unknown> {
    const snapshot: Record<string, unknown> = {
      droppedHighCardinalityLabels: this.droppedHighCardinalityLabels,
      metrics: {} as Record<string, Record<string, number>>,
    };
    const metricMap = snapshot.metrics as Record<string, Record<string, number>>;
    for (const def of this.metrics.values()) {
      metricMap[def.name] = Object.fromEntries(def.series.entries());
    }
    return snapshot;
  }
}

export function createDefaultMetricsRegistry(): LowCardinalityMetricsRegistry {
  return new LowCardinalityMetricsRegistry();
}
