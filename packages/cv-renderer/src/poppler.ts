import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { SafeAppError } from '@azync/security';

const execFileAsync = promisify(execFile);

export interface ParsedPdfinfo {
  pages: number;
  pageSize: string | null;
  title: string | null;
  producer: string | null;
}

export interface ParsedPdffontEntry {
  name: string;
  type: string;
  encoding: string;
  embedded: boolean;
  subset: boolean;
  unicode: boolean;
}

export interface PopplerVerificationReport {
  pdfinfo: ParsedPdfinfo;
  fonts: ParsedPdffontEntry[];
  extractedText: string;
  allFontsEmbedded: boolean;
  allFontsUnicode: boolean;
  hasReplacementGlyphs: boolean;
  missingSnippets: string[];
  forbiddenHits: string[];
  rasterizedPages?: number;
  passed: boolean;
}

export function parsePdfinfo(stdout: string): ParsedPdfinfo {
  const getField = (label: string): string | null => {
    const match = stdout.match(new RegExp(`^${label}:\\s*(.+)$`, 'mi'));
    return match?.[1]?.trim() ?? null;
  };
  const pagesRaw = getField('Pages');
  const pages = pagesRaw ? Number.parseInt(pagesRaw, 10) : 0;
  return {
    pages: Number.isFinite(pages) ? pages : 0,
    pageSize: getField('Page size'),
    title: getField('Title'),
    producer: getField('Producer'),
  };
}

export function parsePdffonts(stdout: string): ParsedPdffontEntry[] {
  const lines = stdout
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) {
    return [];
  }

  const entries: ParsedPdffontEntry[] = [];
  for (const line of lines.slice(2)) {
    if (/^-+$/.test(line.trim())) continue;
    const match = line.match(
      /^(.+?)\s{2,}(.+?)\s+(\S+)\s+(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$/i,
    );
    if (!match) continue;
    entries.push({
      name: (match[1] ?? '').trim(),
      type: (match[2] ?? '').trim(),
      encoding: (match[3] ?? '').trim(),
      embedded: (match[4] ?? '').toLowerCase() === 'yes',
      subset: (match[5] ?? '').toLowerCase() === 'yes',
      unicode: (match[6] ?? '').toLowerCase() === 'yes',
    });
  }
  return entries;
}

export function verifyPopplerOutputs(input: {
  pdfinfoOut: string;
  pdffontsOut: string;
  pdftotextOut: string;
  expectedSnippets: string[];
  forbiddenSubstrings?: string[];
  minPages?: number;
  rasterizedPages?: number;
}): PopplerVerificationReport {
  const pdfinfo = parsePdfinfo(input.pdfinfoOut);
  const fonts = parsePdffonts(input.pdffontsOut);
  const extractedText = input.pdftotextOut;
  const normalizedText = extractedText.replace(/\s+/g, ' ').trim();
  const normalizedTextLower = normalizedText.toLocaleLowerCase('vi-VN');

  const allFontsEmbedded = fonts.length > 0 && fonts.every((f) => f.embedded);
  const allFontsUnicode = fonts.length > 0 && fonts.every((f) => f.unicode);
  const hasReplacementGlyphs = extractedText.includes('\uFFFD');

  const missingSnippets = input.expectedSnippets.filter((snippet) => {
    const normalizedSnippet = snippet.replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi-VN');
    return !normalizedTextLower.includes(normalizedSnippet);
  });

  const forbiddenHits = (input.forbiddenSubstrings ?? []).filter((bad) =>
    normalizedTextLower.includes(bad.replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi-VN')),
  );

  const minPages = input.minPages ?? 1;
  const passed =
    pdfinfo.pages >= minPages &&
    allFontsEmbedded &&
    allFontsUnicode &&
    !hasReplacementGlyphs &&
    missingSnippets.length === 0 &&
    forbiddenHits.length === 0;

  return {
    pdfinfo,
    fonts,
    extractedText,
    allFontsEmbedded,
    allFontsUnicode,
    hasReplacementGlyphs,
    missingSnippets,
    forbiddenHits,
    ...(input.rasterizedPages !== undefined ? { rasterizedPages: input.rasterizedPages } : {}),
    passed,
  };
}

/**
 * Runs `pdfinfo`, `pdffonts`, `pdftotext`, and optionally `pdftoppm` against a PDF buffer.
 * Intended for Linux environments with `poppler-utils` installed (such as `pdf-renderer-sandbox`).
 */
export async function inspectPdfBufferWithPoppler(
  pdfBuffer: Buffer,
  options: {
    expectedSnippets: string[];
    forbiddenSubstrings?: string[];
    minPages?: number;
    rasterize?: boolean;
  },
): Promise<PopplerVerificationReport> {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), 'azync-poppler-'));
  const pdfPath = path.join(tempDir, 'artifact.pdf');
  try {
    writeFileSync(pdfPath, pdfBuffer);
    const [infoRes, fontsRes, textRes] = await Promise.all([
      execFileAsync('pdfinfo', [pdfPath], { timeout: 15_000 }),
      execFileAsync('pdffonts', [pdfPath], { timeout: 15_000 }),
      execFileAsync('pdftotext', ['-enc', 'UTF-8', pdfPath, '-'], { timeout: 15_000 }),
    ]);

    let rasterizedPages: number | undefined;
    if (options.rasterize) {
      const prefix = path.join(tempDir, 'page');
      await execFileAsync('pdftoppm', ['-png', '-r', '100', pdfPath, prefix], { timeout: 30_000 });
      rasterizedPages = readdirSync(tempDir).filter((f) => f.startsWith('page-') && f.endsWith('.png')).length;
    }

    const report = verifyPopplerOutputs({
      pdfinfoOut: infoRes.stdout,
      pdffontsOut: fontsRes.stdout,
      pdftotextOut: textRes.stdout,
      expectedSnippets: options.expectedSnippets,
      ...(options.forbiddenSubstrings !== undefined
        ? { forbiddenSubstrings: options.forbiddenSubstrings }
        : {}),
      ...(options.minPages !== undefined ? { minPages: options.minPages } : {}),
      ...(rasterizedPages !== undefined ? { rasterizedPages } : {}),
    });

    if (!report.passed) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Poppler verification failed (pages=${report.pdfinfo.pages}, embedded=${report.allFontsEmbedded}, missing=${report.missingSnippets.length})`,
      );
    }

    return report;
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}
