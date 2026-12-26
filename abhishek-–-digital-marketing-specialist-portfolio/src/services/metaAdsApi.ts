import { auth } from '../firebase';
import type {
  AggregatedMetaMetrics,
  AutomatedInsightItem,
  CampaignBarPoint,
  CategoryComparisonPoint,
  CsvImportRowInput,
  MetaAdsFilterParams,
  MetaAdsPaginationParams,
  MetaAdsQuickPreset,
  MetaAdsSummaryResponse,
  ObjectiveDistPoint,
  PaginatedCampaignsResponse,
  SpendVsResultPoint,
  StoredMetaCampaignRecord,
  TrendBucketPoint,
} from '../../server/metaAdsDb';
import type { PortfolioPerformanceConfig } from '../data/portfolioPerformanceConfig';

export type {
  AggregatedMetaMetrics,
  AutomatedInsightItem,
  CampaignBarPoint,
  CategoryComparisonPoint,
  CsvImportRowInput,
  MetaAdsFilterParams,
  MetaAdsPaginationParams,
  MetaAdsQuickPreset,
  MetaAdsSummaryResponse,
  ObjectiveDistPoint,
  PaginatedCampaignsResponse,
  SpendVsResultPoint,
  StoredMetaCampaignRecord,
  TrendBucketPoint,
};

function buildFilterSearchParams(filters: MetaAdsFilterParams): URLSearchParams {
  const qs = new URLSearchParams();
  if (filters.category && filters.category !== 'All Categories') {
    qs.set('category', filters.category);
  }
  if (filters.objective && filters.objective !== 'All Objectives') {
    qs.set('objective', filters.objective);
  }
  if (filters.preset && filters.preset !== 'all') {
    qs.set('preset', filters.preset);
  }
  if (filters.status && filters.status !== 'All Statuses') {
    qs.set('status', filters.status);
  }
  if (filters.dateFrom) {
    qs.set('dateFrom', filters.dateFrom);
  }
  if (filters.dateTo) {
    qs.set('dateTo', filters.dateTo);
  }
  if (filters.search && filters.search.trim()) {
    qs.set('search', filters.search.trim());
  }
  return qs;
}

export async function fetchMetaAdsSummary(
  filters: MetaAdsFilterParams,
  signal?: AbortSignal
): Promise<MetaAdsSummaryResponse> {
  const qs = buildFilterSearchParams(filters);
  const res = await fetch(`/api/meta-ads/summary?${qs.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Summary request failed (${res.status})`);
  }
  return (await res.json()) as MetaAdsSummaryResponse;
}

export async function fetchPaginatedMetaAds(
  filters: MetaAdsFilterParams,
  pagination: MetaAdsPaginationParams,
  signal?: AbortSignal
): Promise<PaginatedCampaignsResponse> {
  const qs = buildFilterSearchParams(filters);
  qs.set('page', String(pagination.page));
  qs.set('pageSize', String(pagination.pageSize));
  qs.set('sortBy', pagination.sortBy);
  qs.set('sortDir', pagination.sortDir);
  const res = await fetch(`/api/meta-ads/campaigns?${qs.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Campaigns page request failed (${res.status})`);
  }
  return (await res.json()) as PaginatedCampaignsResponse;
}

export async function fetchCampaignComparison(
  ids: string[],
  signal?: AbortSignal
): Promise<StoredMetaCampaignRecord[]> {
  if (ids.length === 0) return [];
  const qs = new URLSearchParams({ ids: ids.slice(0, 5).join(',') });
  const res = await fetch(`/api/meta-ads/compare?${qs.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Compare request failed (${res.status})`);
  }
  const data = (await res.json()) as { items?: StoredMetaCampaignRecord[] };
  return data.items || [];
}

export interface BulkImportProgress {
  processed: number;
  total: number;
  inserted: number;
  skippedDuplicates: number;
  rejected: number;
}

export async function importMetaAdsInBatches(
  rows: CsvImportRowInput[],
  onProgress?: (p: BulkImportProgress) => void
): Promise<{
  inserted: number;
  skippedDuplicates: number;
  rejected: number;
  totalRecords: number;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with your admin account to import Meta Ads exports.');
  }
  const token = await user.getIdToken();
  const BATCH_SIZE = 5000;

  let inserted = 0;
  let skippedDuplicates = 0;
  let rejected = 0;
  let totalRecords = 0;

  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    const chunk = rows.slice(start, start + BATCH_SIZE);
    const res = await fetch('/api/meta-ads/import', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rows: chunk }),
    });

    const data = (await res.json()) as {
      error?: string;
      inserted?: number;
      skippedDuplicates?: number;
      rejected?: number;
      totalRecords?: number;
    };

    if (!res.ok) {
      throw new Error(data.error || `Import failed (${res.status})`);
    }

    inserted += data.inserted || 0;
    skippedDuplicates += data.skippedDuplicates || 0;
    rejected += data.rejected || 0;
    totalRecords = data.totalRecords || totalRecords;

    onProgress?.({
      processed: Math.min(rows.length, start + chunk.length),
      total: rows.length,
      inserted,
      skippedDuplicates,
      rejected,
    });
  }

  return { inserted, skippedDuplicates, rejected, totalRecords };
}

export async function clearImportedMetaAds(): Promise<{
  removed: number;
  totalRecords: number;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Admin sign-in required.');
  }
  const token = await user.getIdToken();
  const res = await fetch('/api/meta-ads/imported', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = (await res.json()) as {
    error?: string;
    removed?: number;
    totalRecords?: number;
  };
  if (!res.ok) {
    throw new Error(data.error || `Reset failed (${res.status})`);
  }
  return {
    removed: data.removed || 0,
    totalRecords: data.totalRecords || 0,
  };
}

// ============================================================================
// CENTRALIZED PORTFOLIO PERFORMANCE CONFIG API (READ PUBLIC, WRITE ADMIN-ONLY)
// ============================================================================

export async function fetchPortfolioPerformanceConfig(
  signal?: AbortSignal
): Promise<PortfolioPerformanceConfig> {
  const res = await fetch('/api/performance-config', { signal });
  if (!res.ok) {
    throw new Error(`Performance config request failed (${res.status})`);
  }
  const data = (await res.json()) as { config: PortfolioPerformanceConfig };
  return data.config;
}

export async function updatePortfolioPerformanceConfig(
  config: Partial<PortfolioPerformanceConfig>
): Promise<PortfolioPerformanceConfig> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Admin sign-in is required to update portfolio performance assumptions.');
  }
  const token = await user.getIdToken();
  const res = await fetch('/api/performance-config', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ config }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    config?: PortfolioPerformanceConfig;
    error?: string;
    errors?: string[];
  };
  if (!res.ok || !data.config) {
    throw new Error(data.error || `Failed to save performance configuration (${res.status})`);
  }
  return data.config;
}

export async function resetPortfolioPerformanceConfigApi(): Promise<PortfolioPerformanceConfig> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Admin sign-in is required to reset portfolio performance assumptions.');
  }
  const token = await user.getIdToken();
  const res = await fetch('/api/performance-config', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = (await res.json()) as {
    ok?: boolean;
    config?: PortfolioPerformanceConfig;
    error?: string;
  };
  if (!res.ok || !data.config) {
    throw new Error(data.error || `Failed to reset performance configuration (${res.status})`);
  }
  return data.config;
}

// ============================================================================
// META ADS MANAGER CSV PARSER (RFC-4180 SAFE, ZERO FABRICATED COLUMNS)
// ============================================================================
function parseCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i += 1;
      }
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

function parseNumericCell(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[₹$,%\s,]/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === '—') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function findHeaderIndex(headers: string[], candidates: string[]): number {
  const lowerHeaders = headers.map((h) => h.toLowerCase().trim());
  for (const candidate of candidates) {
    const exact = lowerHeaders.indexOf(candidate);
    if (exact !== -1) return exact;
  }
  for (const candidate of candidates) {
    const partial = lowerHeaders.findIndex((h) => h.includes(candidate));
    if (partial !== -1) return partial;
  }
  return -1;
}

export function parseMetaAdsCsv(
  csvText: string,
  defaultCategory = 'Imported Meta Account'
): CsvImportRowInput[] {
  const table = parseCsvLines(csvText);
  if (table.length < 2) return [];

  const headers = table[0];
  const idxName = findHeaderIndex(headers, ['campaign name', 'ad set name', 'campaign']);
  const idxCategory = findHeaderIndex(headers, ['business category', 'category', 'account name', 'industry']);
  const idxObjective = findHeaderIndex(headers, ['objective', 'campaign objective']);
  const idxResultLabel = findHeaderIndex(headers, ['result indicator', 'result type', 'result label']);
  const idxResults = findHeaderIndex(headers, ['results', 'leads', 'purchases']);
  const idxCpr = findHeaderIndex(headers, ['cost per results', 'cost per result', 'cpl', 'cpa']);
  const idxSpend = findHeaderIndex(headers, ['amount spent', 'spend', 'cost']);
  const idxReach = findHeaderIndex(headers, ['reach']);
  const idxImpressions = findHeaderIndex(headers, ['impressions', 'views']);
  const idxFrequency = findHeaderIndex(headers, ['frequency']);
  const idxClicks = findHeaderIndex(headers, ['link clicks', 'clicks (all)', 'clicks']);
  const idxLpv = findHeaderIndex(headers, ['landing page views', 'lpv']);
  const idxStatus = findHeaderIndex(headers, ['campaign delivery', 'delivery', 'status']);
  const idxStart = findHeaderIndex(headers, ['starts', 'reporting starts', 'launch date', 'date']);
  const idxEnd = findHeaderIndex(headers, ['reporting ends', 'ends']);
  const idxBudget = findHeaderIndex(headers, ['budget', 'daily budget']);
  const idxAttribution = findHeaderIndex(headers, ['attribution setting', 'attribution']);

  if (idxName === -1) return [];

  const parsed: CsvImportRowInput[] = [];
  for (let i = 1; i < table.length; i += 1) {
    const cols = table[i];
    const campaignName = (cols[idxName] || '').trim();
    if (!campaignName || campaignName.toLowerCase() === 'total') continue;

    const rawStatus = idxStatus >= 0 ? (cols[idxStatus] || '').toLowerCase() : '';
    const status: 'Active' | 'Completed' = rawStatus.includes('active') ? 'Active' : 'Completed';

    const startVal = idxStart >= 0 ? (cols[idxStart] || '').trim() : '';
    const endVal = idxEnd >= 0 ? (cols[idxEnd] || '').trim() : '';
    const reportingPeriod =
      startVal && endVal
        ? `${startVal} to ${endVal}`
        : startVal || 'Meta Ads CSV Export';

    const isoMatch = /^\d{4}-\d{2}-\d{2}/.exec(startVal);
    const launchDateIso = isoMatch ? isoMatch[0] : null;

    parsed.push({
      campaignName,
      businessCategory:
        (idxCategory >= 0 && cols[idxCategory]) || defaultCategory,
      objective: idxObjective >= 0 ? cols[idxObjective] : 'Lead Generation',
      resultLabel: idxResultLabel >= 0 ? cols[idxResultLabel] : undefined,
      resultsCount: parseNumericCell(idxResults >= 0 ? cols[idxResults] : undefined) ?? 0,
      costPerResult: parseNumericCell(idxCpr >= 0 ? cols[idxCpr] : undefined) ?? undefined,
      amountSpent: parseNumericCell(idxSpend >= 0 ? cols[idxSpend] : undefined) ?? 0,
      reach: parseNumericCell(idxReach >= 0 ? cols[idxReach] : undefined) ?? 0,
      impressions: parseNumericCell(idxImpressions >= 0 ? cols[idxImpressions] : undefined),
      frequency: parseNumericCell(idxFrequency >= 0 ? cols[idxFrequency] : undefined) ?? undefined,
      clicks: parseNumericCell(idxClicks >= 0 ? cols[idxClicks] : undefined),
      landingPageViews: parseNumericCell(idxLpv >= 0 ? cols[idxLpv] : undefined),
      dailyBudget: parseNumericCell(idxBudget >= 0 ? cols[idxBudget] : undefined),
      budgetType:
        parseNumericCell(idxBudget >= 0 ? cols[idxBudget] : undefined) !== null
          ? 'Daily Budget'
          : 'Ad Set Budget',
      status,
      attribution: idxAttribution >= 0 ? cols[idxAttribution] || null : null,
      launchDateLabel: startVal || 'Imported',
      launchDateIso,
      reportingPeriod,
    });
  }

  return parsed;
}
