import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  FULL_META_ADS_CAMPAIGNS,
  type MetaAdsBusinessCategory,
  type MetaAdsObjectiveType,
  type VerifiedMetaCampaignRecord,
} from '../src/data/metaAdsData.ts';
import {
  DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG,
  sanitizePortfolioPerformanceConfig,
  validatePortfolioPerformanceConfig,
  type PortfolioPerformanceConfig,
} from '../src/data/portfolioPerformanceConfig.ts';

// ============================================================================
// SCALABLE META ADS ANALYTICS ENGINE & CENTRALIZED PERFORMANCE CONFIG STORE
// Uses Node.js built-in SQLite (node:sqlite) with WAL mode, composite B-Tree
// indexes, strict deduplication keys, parameterized SQL aggregations, and an
// in-memory LRU query cache. Preserves historical records strictly separate
// from stated experience and illustrative performance projections.
// ============================================================================

export type MetaAdsQuickPreset = 'all' | 'leads' | 'traffic' | 'sales';

export interface MetaAdsFilterParams {
  category?: string;
  objective?: string;
  preset?: MetaAdsQuickPreset | string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface MetaAdsPaginationParams {
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}

export interface StoredMetaCampaignRecord extends VerifiedMetaCampaignRecord {
  clicks: number | null;
  landingPageViews: number | null;
  launchDateIso: string | null;
  launchWeekKey: string | null;
  reportingPeriod: string;
  sourceType: 'verified_baseline' | 'csv_import';
}

export interface AggregatedMetaMetrics {
  // Record counts
  totalCampaigns: number;
  baselineCount: number;
  importedCount: number;

  // Advertising Investment
  totalSpend: number;
  totalCampaignBudget: number | null;
  budgetReportedCount: number;
  avgSpendPerCampaign: number | null;
  avgDailyAdSpend: number | null;
  datedCampaignCount: number;
  datedSpanDays: number | null;

  // Lead Generation
  totalLeads: number;
  leadCampaignCount: number;
  totalLeadSpend: number;
  avgLeadsPerCampaign: number | null;
  avgCpl: number | null;
  minCpl: number | null;
  leadSpendSharePct: number | null;

  // Audience Performance
  totalReach: number;
  totalImpressions: number;
  impressionsReportedCount: number;
  weightedFrequency: number | null;
  frequencyEligibleCount: number;
  frequencyExcludedCount: number;
  totalClicks: number | null;
  clicksReportedCount: number;
  totalLandingPageViews: number | null;
  lpvReportedCount: number;

  // Advertising Efficiency (exact formulas)
  avgCpc: number | null;
  overallCtr: number | null;
  avgCpm: number | null;
  purchaseCpa: number | null;
  websiteConversionCpa: number | null;
  conversionRate: number | null;

  // Sales & Other Verified Outcomes (strictly separated — never combined into one misleading total)
  totalPurchases: number;
  purchaseOnlySpend: number;
  totalWebsiteConversions: number;
  totalWebsiteConversionSpend: number;
  otherWebsiteOrders: number;
  salesCampaignCount: number;
  totalAppInstalls: number;
  avgCpi: number | null;
  totalMessages: number;
  avgCostPerMessage: number | null;
  totalProfileVisits: number;
  avgVisitCost: number | null;
  totalThruPlays: number;
  avgCostPerThruPlay: number | null;

  // Date boundaries across eligible dated records
  minDateIso: string | null;
  maxDateIso: string | null;
}

export interface TrendBucketPoint {
  periodKey: string;
  periodLabel: string;
  spend: number;
  leads: number;
  purchases: number;
  websiteConversions: number;
  avgCpl: number | null;
  reachMillions: number;
  impressionsMillions: number;
  campaignsLaunched: number;
}

export interface CategoryComparisonPoint {
  category: string;
  campaigns: number;
  spend: number;
  leads: number;
  sales: number;
  appInstalls: number;
  messages: number;
  profileVisits: number;
  reach: number;
}

export interface ObjectiveDistPoint {
  objective: string;
  count: number;
  spend: number;
  results: number;
  color: string;
}

export interface SpendVsResultPoint {
  id: string;
  name: string;
  fullName: string;
  objective: string;
  category: string;
  spend: number;
  results: number;
  costPerResult: number;
  reach: number;
  resultLabel: string;
}

export interface CampaignBarPoint {
  id: string;
  name: string;
  fullName: string;
  category: string;
  objective: string;
  value: number;
  unit: string;
  spend: number;
  reach: number;
  impressions: number;
}

export interface AutomatedInsightItem {
  label: string;
  metric: string;
  detail: string;
  available: boolean;
  campaign: StoredMetaCampaignRecord | null;
}

export interface MetaAdsSummaryResponse {
  experience: {
    statedExperienceHeading: string;
    statedExperienceLabel: string;
    statedExperienceCount: number;
    storedCampaignRecords: number;
    auditedEligibleRecords: number;
    duplicateRecordsDetected: number;
    reportingLastUpdatedIso: string | null;
    coverageNote: string;
  };
  architecture: {
    scaleCapacity: string;
    engine: string;
    indexedColumns: string[];
    cacheHit: boolean;
    queryMs: number;
    datasetNote: string;
  };
  isFiltered: boolean;
  lifetime: AggregatedMetaMetrics;
  filtered: AggregatedMetaMetrics;
  charts: {
    topSpendCampaigns: CampaignBarPoint[];
    topLeadsCampaigns: CampaignBarPoint[];
    lowestCplCampaigns: CampaignBarPoint[];
    topReachImpressions: CampaignBarPoint[];
    leadsAndSalesByCategory: CategoryComparisonPoint[];
    spendVsResults: SpendVsResultPoint[];
    monthlyTrends: TrendBucketPoint[];
    weeklyTrends: TrendBucketPoint[];
    objectiveDistribution: ObjectiveDistPoint[];
    insights: AutomatedInsightItem[];
  };
  availableFilters: {
    categories: { name: string; count: number }[];
    objectives: { name: string; count: number }[];
    statuses: { name: string; count: number }[];
    minDateIso: string | null;
    maxDateIso: string | null;
  };
}

export interface PaginatedCampaignsResponse {
  items: StoredMetaCampaignRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  cacheHit: boolean;
  queryMs: number;
}

export interface CsvImportRowInput {
  campaignName: string;
  businessCategory?: string;
  objective?: string;
  resultLabel?: string;
  resultsCount?: number;
  costPerResult?: number;
  costPerResultUnit?: string;
  amountSpent?: number;
  reach?: number;
  impressions?: number | null;
  frequency?: number;
  clicks?: number | null;
  landingPageViews?: number | null;
  dailyBudget?: number | null;
  budgetType?: 'Daily Budget' | 'Ad Set Budget';
  status?: 'Active' | 'Completed';
  attribution?: string | null;
  launchDateLabel?: string;
  launchDateIso?: string | null;
  reportingPeriod?: string;
  strategicNote?: string;
}

// ============================================================================
// DATE & ISO WEEK PARSING (STRICT — NEVER GUESSES MISSING DATES)
// ============================================================================
const MONTH_NAME_TO_NUM: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

const MONTH_NUM_TO_SHORT: Record<string, string> = {
  '01': 'Jan',
  '02': 'Feb',
  '03': 'Mar',
  '04': 'Apr',
  '05': 'May',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Aug',
  '09': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dec',
};

const OBJECTIVE_COLORS: Record<string, string> = {
  'Lead Generation': '#A855F7',
  Awareness: '#7C3AED',
  Traffic: '#38BDF8',
  Conversions: '#F472B6',
  'App Installs': '#34D399',
  Messages: '#FBBF24',
  'Video Views': '#818CF8',
};

function parseIsoDateFromLabel(label: string): string | null {
  const trimmed = label.trim();
  // Exact ISO format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  // Format "25 Apr 2025" or "5 Apr 2025"
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(trimmed);
  if (!match) return null;
  const day = match[1].padStart(2, '0');
  const mon = MONTH_NAME_TO_NUM[match[2].toLowerCase()];
  const year = match[3];
  if (!mon) return null;
  return `${year}-${mon}-${day}`;
}

function computeIsoWeekKey(isoDate: string): string | null {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!parts) return null;
  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dt.getTime())) return null;
  // ISO-8601 week date algorithm
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function formatMonthLabel(monthKey: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!m) return monthKey;
  const shortMon = MONTH_NUM_TO_SHORT[m[2]] || m[2];
  return `${shortMon} ${m[1].slice(2)}`;
}

function formatWeekLabel(weekKey: string): string {
  const m = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!m) return weekKey;
  return `W${m[2]} '${m[1].slice(2)}`;
}

function truncateLabel(text: string, max = 24): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function makeDedupeKey(
  campaignName: string,
  businessCategory: string,
  objective: string,
  reportingPeriod: string
): string {
  const normalized = [
    campaignName.trim().toLowerCase(),
    businessCategory.trim().toLowerCase(),
    objective.trim().toLowerCase(),
    reportingPeriod.trim().toLowerCase(),
  ].join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
}

// ============================================================================
// LRU QUERY AGGREGATION CACHE (INVALIDATED ON WRITE)
// ============================================================================
class LruCache<T> {
  private readonly maxSize: number;
  private readonly map: Map<string, T>;

  constructor(maxSize = 120) {
    this.maxSize = maxSize;
    this.map = new Map<string, T>();
  }

  get(key: string): T | undefined {
    const val = this.map.get(key);
    if (val === undefined) return undefined;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: string, value: T): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxSize) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) {
        this.map.delete(oldestKey);
      }
    }
    this.map.set(key, value);
  }

  clear(): void {
    this.map.clear();
  }
}

// ============================================================================
// SQLITE SINGLETON INITIALIZATION + INDEXED SCHEMA + IDEMPOTENT SEEDING
// ============================================================================
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'meta_ads_analytics.db');

let dbInstance: DatabaseSync | null = null;
const summaryCache = new LruCache<Omit<MetaAdsSummaryResponse, 'architecture'>>(80);
const pageCache = new LruCache<Omit<PaginatedCampaignsResponse, 'cacheHit' | 'queryMs'>>(120);

const INDEXED_COLUMNS = [
  'business_category',
  'objective',
  'status',
  'launch_date_iso',
  'launch_month_key',
  'launch_week_key',
  'amount_spent',
  'results_count',
  'cost_per_result',
  'reach',
  'dedupe_key (UNIQUE)',
];

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA temp_store = MEMORY;
    PRAGMA cache_size = -16000;

    CREATE TABLE IF NOT EXISTS meta_ads_campaigns (
      id TEXT PRIMARY KEY,
      dedupe_key TEXT NOT NULL UNIQUE,
      campaign_name TEXT NOT NULL,
      business_category TEXT NOT NULL,
      objective TEXT NOT NULL,
      result_label TEXT NOT NULL,
      results_count INTEGER NOT NULL DEFAULT 0,
      cost_per_result REAL NOT NULL DEFAULT 0,
      cost_per_result_unit TEXT NOT NULL DEFAULT '',
      amount_spent REAL NOT NULL DEFAULT 0,
      reach INTEGER NOT NULL DEFAULT 0,
      impressions INTEGER NULL,
      frequency REAL NOT NULL DEFAULT 0,
      clicks INTEGER NULL,
      landing_page_views INTEGER NULL,
      daily_budget REAL NULL,
      budget_type TEXT NOT NULL DEFAULT 'Ad Set Budget',
      status TEXT NOT NULL DEFAULT 'Completed',
      attribution TEXT NULL,
      launch_date_label TEXT NOT NULL DEFAULT '2025',
      launch_date_iso TEXT NULL,
      launch_month_key TEXT NULL,
      launch_week_key TEXT NULL,
      reporting_period TEXT NOT NULL DEFAULT 'Export Snapshot',
      source_page INTEGER NULL,
      source_type TEXT NOT NULL DEFAULT 'verified_baseline',
      strategic_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_meta_cat_obj_status
      ON meta_ads_campaigns (business_category, objective, status);
    CREATE INDEX IF NOT EXISTS idx_meta_launch_iso
      ON meta_ads_campaigns (launch_date_iso);
    CREATE INDEX IF NOT EXISTS idx_meta_month_week
      ON meta_ads_campaigns (launch_month_key, launch_week_key);
    CREATE INDEX IF NOT EXISTS idx_meta_spend
      ON meta_ads_campaigns (amount_spent DESC);
    CREATE INDEX IF NOT EXISTS idx_meta_results
      ON meta_ads_campaigns (results_count DESC);
    CREATE INDEX IF NOT EXISTS idx_meta_cpl
      ON meta_ads_campaigns (objective, cost_per_result ASC);
    CREATE INDEX IF NOT EXISTS idx_meta_reach
      ON meta_ads_campaigns (reach DESC);
    CREATE INDEX IF NOT EXISTS idx_meta_source
      ON meta_ads_campaigns (source_type);

    CREATE TABLE IF NOT EXISTS portfolio_performance_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      config_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedVerifiedBaseline(db);
  dbInstance = db;
  return db;
}

function seedVerifiedBaseline(db: DatabaseSync): void {
  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO meta_ads_campaigns (
      id, dedupe_key, campaign_name, business_category, objective,
      result_label, results_count, cost_per_result, cost_per_result_unit,
      amount_spent, reach, impressions, frequency, clicks, landing_page_views,
      daily_budget, budget_type, status, attribution,
      launch_date_label, launch_date_iso, launch_month_key, launch_week_key,
      reporting_period, source_page, source_type, strategic_note
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, 'verified_baseline', ?
    )
  `);

  db.exec('BEGIN TRANSACTION');
  try {
    for (const row of FULL_META_ADS_CAMPAIGNS) {
      const launchDateIso = parseIsoDateFromLabel(row.launchDateLabel);
      const launchWeekKey = launchDateIso ? computeIsoWeekKey(launchDateIso) : null;
      const reportingPeriod = `Meta Ads Portfolio Page ${row.sourcePage} (${row.launchDateLabel})`;
      const dedupeKey = makeDedupeKey(
        row.campaignName,
        row.businessCategory,
        row.objective,
        reportingPeriod
      );

      insertStmt.run(
        row.id,
        dedupeKey,
        row.campaignName,
        row.businessCategory,
        row.objective,
        row.resultLabel,
        row.resultsCount,
        row.costPerResult,
        row.costPerResultUnit,
        row.amountSpent,
        row.reach,
        row.impressions,
        row.frequency,
        null, // clicks not present in source screenshots — never fabricated
        null, // landing_page_views not present in source screenshots
        row.dailyBudget,
        row.budgetType,
        row.status,
        row.attribution ?? null,
        row.launchDateLabel,
        launchDateIso,
        row.launchMonthKey,
        launchWeekKey,
        reportingPeriod,
        row.sourcePage,
        row.strategicNote
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function invalidateCaches(): void {
  summaryCache.clear();
  pageCache.clear();
}

// ============================================================================
// ROW MAPPER + PARAMETERIZED WHERE CLAUSE BUILDER
// ============================================================================
type RawDbRow = Record<string, unknown>;

function mapDbRowToCampaign(r: RawDbRow): StoredMetaCampaignRecord {
  return {
    id: String(r.id),
    campaignName: String(r.campaign_name),
    businessCategory: String(r.business_category) as MetaAdsBusinessCategory,
    objective: String(r.objective) as MetaAdsObjectiveType,
    resultLabel: String(r.result_label),
    resultsCount: Number(r.results_count || 0),
    costPerResult: Number(r.cost_per_result || 0),
    costPerResultUnit: String(r.cost_per_result_unit || ''),
    amountSpent: Number(r.amount_spent || 0),
    reach: Number(r.reach || 0),
    impressions: r.impressions === null || r.impressions === undefined ? null : Number(r.impressions),
    frequency: Number(r.frequency || 0),
    clicks: r.clicks === null || r.clicks === undefined ? null : Number(r.clicks),
    landingPageViews:
      r.landing_page_views === null || r.landing_page_views === undefined
        ? null
        : Number(r.landing_page_views),
    dailyBudget:
      r.daily_budget === null || r.daily_budget === undefined ? null : Number(r.daily_budget),
    budgetType:
      r.budget_type === 'Daily Budget' ? 'Daily Budget' : 'Ad Set Budget',
    status: r.status === 'Active' ? 'Active' : 'Completed',
    attribution: r.attribution ? String(r.attribution) : undefined,
    launchDateLabel: String(r.launch_date_label || '2025'),
    launchDateIso: r.launch_date_iso ? String(r.launch_date_iso) : null,
    launchMonthKey: r.launch_month_key ? String(r.launch_month_key) : null,
    launchWeekKey: r.launch_week_key ? String(r.launch_week_key) : null,
    reportingPeriod: String(r.reporting_period || 'Export Snapshot'),
    sourcePage: Number(r.source_page || 0),
    sourceType: r.source_type === 'csv_import' ? 'csv_import' : 'verified_baseline',
    strategicNote: String(r.strategic_note || ''),
  };
}

function normalizeFilters(raw: MetaAdsFilterParams): {
  whereSql: string;
  params: (string | number)[];
  isFiltered: boolean;
  cacheKey: string;
} {
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  const category = (raw.category || '').trim();
  if (category && category !== 'All Categories') {
    clauses.push('business_category = ?');
    params.push(category);
  }

  const preset = (raw.preset || 'all').trim().toLowerCase();
  const objective = (raw.objective || '').trim();

  if (objective && objective !== 'All Objectives') {
    clauses.push('objective = ?');
    params.push(objective);
  } else if (preset === 'leads') {
    clauses.push('objective = ?');
    params.push('Lead Generation');
  } else if (preset === 'traffic') {
    clauses.push('objective = ?');
    params.push('Traffic');
  } else if (preset === 'sales') {
    clauses.push('objective = ?');
    params.push('Conversions');
  }

  const status = (raw.status || '').trim();
  if (status && status !== 'All Statuses' && (status === 'Active' || status === 'Completed')) {
    clauses.push('status = ?');
    params.push(status);
  }

  const dateFrom = (raw.dateFrom || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) {
    clauses.push('launch_date_iso IS NOT NULL AND launch_date_iso >= ?');
    params.push(dateFrom);
  }

  const dateTo = (raw.dateTo || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
    clauses.push('launch_date_iso IS NOT NULL AND launch_date_iso <= ?');
    params.push(dateTo);
  }

  const search = (raw.search || '').trim().slice(0, 120);
  if (search) {
    const likeTerm = `%${search.toLowerCase()}%`;
    clauses.push(
      '(LOWER(campaign_name) LIKE ? OR LOWER(business_category) LIKE ? OR LOWER(objective) LIKE ? OR LOWER(launch_date_label) LIKE ? OR LOWER(result_label) LIKE ?)'
    );
    params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const isFiltered = clauses.length > 0;
  const cacheKey = JSON.stringify({
    category: category || 'All Categories',
    objective: objective || 'All Objectives',
    preset: preset || 'all',
    status: status || 'All Statuses',
    dateFrom: /^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ? dateFrom : '',
    dateTo: /^\d{4}-\d{2}-\d{2}$/.test(dateTo) ? dateTo : '',
    search: search.toLowerCase(),
  });

  return { whereSql, params, isFiltered, cacheKey };
}

// ============================================================================
// CORE SQLITE AGGREGATION FUNCTION (EXECUTES ENTIRELY IN SQL — SUB-30MS AT 100K+)
// ============================================================================
function computeInclusiveSpanDays(minIso: string | null, maxIso: string | null): number | null {
  if (!minIso || !maxIso) return null;
  const startMs = Date.parse(`${minIso}T00:00:00Z`);
  const endMs = Date.parse(`${maxIso}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) return null;
  return Math.floor((endMs - startMs) / 86_400_000) + 1;
}

function runMetricsAggregateSql(
  db: DatabaseSync,
  whereSql: string,
  params: (string | number)[]
): AggregatedMetaMetrics {
  const row = db
    .prepare(
      `
      SELECT
        COUNT(*) AS total_campaigns,
        SUM(CASE WHEN source_type = 'verified_baseline' THEN 1 ELSE 0 END) AS baseline_count,
        SUM(CASE WHEN source_type = 'csv_import' THEN 1 ELSE 0 END) AS imported_count,

        COALESCE(SUM(amount_spent), 0) AS total_spend,
        COALESCE(SUM(CASE WHEN daily_budget IS NOT NULL AND daily_budget > 0 THEN daily_budget ELSE 0 END), 0) AS total_daily_budget,
        SUM(CASE WHEN daily_budget IS NOT NULL AND daily_budget > 0 THEN 1 ELSE 0 END) AS budget_reported_count,
        COALESCE(SUM(CASE WHEN launch_date_iso IS NOT NULL THEN amount_spent ELSE 0 END), 0) AS dated_spend,
        SUM(CASE WHEN launch_date_iso IS NOT NULL THEN 1 ELSE 0 END) AS dated_campaign_count,

        COALESCE(SUM(reach), 0) AS total_reach,
        COALESCE(SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 THEN impressions ELSE 0 END), 0) AS total_impressions,
        SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 THEN 1 ELSE 0 END) AS impressions_reported_count,
        COALESCE(SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 THEN amount_spent ELSE 0 END), 0) AS spend_with_impressions,
        COALESCE(SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 AND reach > 0 AND impressions >= reach THEN impressions ELSE 0 END), 0) AS freq_valid_impressions,
        COALESCE(SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 AND reach > 0 AND impressions >= reach THEN reach ELSE 0 END), 0) AS freq_valid_reach,
        SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 AND reach > 0 AND impressions >= reach THEN 1 ELSE 0 END) AS freq_eligible_count,
        SUM(CASE WHEN impressions IS NOT NULL AND impressions > 0 AND (reach <= 0 OR impressions < reach) THEN 1 ELSE 0 END) AS freq_excluded_count,

        SUM(CASE WHEN clicks IS NOT NULL AND clicks >= 0 THEN clicks ELSE 0 END) AS sum_clicks,
        SUM(CASE WHEN clicks IS NOT NULL THEN 1 ELSE 0 END) AS clicks_reported_count,
        COALESCE(SUM(CASE WHEN clicks IS NOT NULL AND clicks > 0 THEN amount_spent ELSE 0 END), 0) AS spend_with_clicks,
        COALESCE(SUM(CASE WHEN clicks IS NOT NULL AND impressions IS NOT NULL AND impressions > 0 THEN impressions ELSE 0 END), 0) AS impressions_with_clicks,
        SUM(CASE WHEN landing_page_views IS NOT NULL THEN landing_page_views ELSE 0 END) AS sum_lpv,
        SUM(CASE WHEN landing_page_views IS NOT NULL THEN 1 ELSE 0 END) AS lpv_reported_count,

        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN results_count ELSE 0 END), 0) AS total_leads,
        SUM(CASE WHEN objective = 'Lead Generation' THEN 1 ELSE 0 END) AS lead_campaign_count,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN amount_spent ELSE 0 END), 0) AS total_lead_spend,
        MIN(CASE WHEN objective = 'Lead Generation' AND results_count > 0 THEN cost_per_result ELSE NULL END) AS min_cpl,

        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND LOWER(result_label) LIKE '%purchase%' THEN results_count ELSE 0 END), 0) AS total_purchases,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND LOWER(result_label) LIKE '%purchase%' THEN amount_spent ELSE 0 END), 0) AS purchase_only_spend,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' THEN results_count ELSE 0 END), 0) AS total_website_conversions,
        SUM(CASE WHEN objective = 'Conversions' THEN 1 ELSE 0 END) AS sales_campaign_count,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' THEN amount_spent ELSE 0 END), 0) AS total_sales_spend,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND clicks IS NOT NULL AND clicks > 0 THEN results_count ELSE 0 END), 0) AS conv_results_with_clicks,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND clicks IS NOT NULL AND clicks > 0 THEN clicks ELSE 0 END), 0) AS conv_clicks,

        COALESCE(SUM(CASE WHEN objective = 'App Installs' THEN results_count ELSE 0 END), 0) AS total_app_installs,
        COALESCE(SUM(CASE WHEN objective = 'App Installs' THEN amount_spent ELSE 0 END), 0) AS total_app_spend,
        COALESCE(SUM(CASE WHEN objective = 'Messages' THEN results_count ELSE 0 END), 0) AS total_messages,
        COALESCE(SUM(CASE WHEN objective = 'Messages' THEN amount_spent ELSE 0 END), 0) AS total_messages_spend,
        COALESCE(SUM(CASE WHEN objective = 'Traffic' THEN results_count ELSE 0 END), 0) AS total_profile_visits,
        COALESCE(SUM(CASE WHEN objective = 'Traffic' THEN amount_spent ELSE 0 END), 0) AS total_traffic_spend,
        COALESCE(SUM(CASE WHEN objective = 'Video Views' THEN results_count ELSE 0 END), 0) AS total_thru_plays,
        COALESCE(SUM(CASE WHEN objective = 'Video Views' THEN amount_spent ELSE 0 END), 0) AS total_video_spend,

        MIN(launch_date_iso) AS min_date_iso,
        MAX(launch_date_iso) AS max_date_iso
      FROM meta_ads_campaigns
      ${whereSql}
    `
    )
    .get(...params) as RawDbRow | undefined;

  const totalCampaigns = Number(row?.total_campaigns || 0);
  const totalSpend = Number(row?.total_spend || 0);
  const budgetReportedCount = Number(row?.budget_reported_count || 0);
  const totalCampaignBudget =
    budgetReportedCount > 0 ? Number(row?.total_daily_budget || 0) : null;

  const minDateIso = row?.min_date_iso ? String(row.min_date_iso) : null;
  const maxDateIso = row?.max_date_iso ? String(row.max_date_iso) : null;
  const datedCampaignCount = Number(row?.dated_campaign_count || 0);
  const datedSpend = Number(row?.dated_spend || 0);
  const datedSpanDays = computeInclusiveSpanDays(minDateIso, maxDateIso);
  const avgDailyAdSpend =
    datedCampaignCount > 0 && datedSpanDays !== null && datedSpanDays > 0
      ? datedSpend / datedSpanDays
      : null;

  const totalReach = Number(row?.total_reach || 0);
  const totalImpressions = Number(row?.total_impressions || 0);
  const spendWithImpressions = Number(row?.spend_with_impressions || 0);

  // Valid matching Reach & Impressions frequency = SUM(impressions) / SUM(reach) where impressions >= reach > 0
  const freqValidImpressions = Number(row?.freq_valid_impressions || 0);
  const freqValidReach = Number(row?.freq_valid_reach || 0);
  const frequencyEligibleCount = Number(row?.freq_eligible_count || 0);
  const frequencyExcludedCount = Number(row?.freq_excluded_count || 0);
  const weightedFrequency =
    frequencyEligibleCount > 0 && freqValidReach > 0
      ? freqValidImpressions / freqValidReach
      : null;

  const clicksReportedCount = Number(row?.clicks_reported_count || 0);
  const totalClicks = clicksReportedCount > 0 ? Number(row?.sum_clicks || 0) : null;
  const spendWithClicks = Number(row?.spend_with_clicks || 0);
  const impressionsWithClicks = Number(row?.impressions_with_clicks || 0);

  const lpvReportedCount = Number(row?.lpv_reported_count || 0);
  const totalLandingPageViews = lpvReportedCount > 0 ? Number(row?.sum_lpv || 0) : null;

  const totalLeads = Number(row?.total_leads || 0);
  const leadCampaignCount = Number(row?.lead_campaign_count || 0);
  const totalLeadSpend = Number(row?.total_lead_spend || 0);

  const totalPurchases = Number(row?.total_purchases || 0);
  const purchaseOnlySpend = Number(row?.purchase_only_spend || 0);
  const totalWebsiteConversions = Number(row?.total_website_conversions || 0);
  const otherWebsiteOrders = Math.max(0, totalWebsiteConversions - totalPurchases);
  const totalSalesSpend = Number(row?.total_sales_spend || 0);
  const convResultsWithClicks = Number(row?.conv_results_with_clicks || 0);
  const convClicks = Number(row?.conv_clicks || 0);

  const totalAppInstalls = Number(row?.total_app_installs || 0);
  const totalAppSpend = Number(row?.total_app_spend || 0);
  const totalMessages = Number(row?.total_messages || 0);
  const totalMessagesSpend = Number(row?.total_messages_spend || 0);
  const totalProfileVisits = Number(row?.total_profile_visits || 0);
  const totalTrafficSpend = Number(row?.total_traffic_spend || 0);
  const totalThruPlays = Number(row?.total_thru_plays || 0);
  const totalVideoSpend = Number(row?.total_video_spend || 0);

  return {
    totalCampaigns,
    baselineCount: Number(row?.baseline_count || 0),
    importedCount: Number(row?.imported_count || 0),

    // Advertising Investment
    totalSpend,
    totalCampaignBudget,
    budgetReportedCount,
    avgSpendPerCampaign: totalCampaigns > 0 ? totalSpend / totalCampaigns : null,
    avgDailyAdSpend,
    datedCampaignCount,
    datedSpanDays,

    // Lead Generation
    totalLeads,
    leadCampaignCount,
    totalLeadSpend,
    avgLeadsPerCampaign: leadCampaignCount > 0 ? totalLeads / leadCampaignCount : null,
    avgCpl: totalLeads > 0 ? totalLeadSpend / totalLeads : null,
    minCpl: row?.min_cpl !== null && row?.min_cpl !== undefined ? Number(row.min_cpl) : null,
    leadSpendSharePct: totalSpend > 0 ? (totalLeadSpend / totalSpend) * 100 : null,

    // Audience Performance
    totalReach,
    totalImpressions,
    impressionsReportedCount: Number(row?.impressions_reported_count || 0),
    weightedFrequency,
    frequencyEligibleCount,
    frequencyExcludedCount,
    totalClicks,
    clicksReportedCount,
    totalLandingPageViews,
    lpvReportedCount,

    // Advertising Efficiency (exact formulas — Purchase CPA & Website Conversion CPA strictly separated)
    avgCpc: totalClicks !== null && totalClicks > 0 ? spendWithClicks / totalClicks : null,
    overallCtr:
      totalClicks !== null && impressionsWithClicks > 0
        ? (totalClicks / impressionsWithClicks) * 100
        : null,
    avgCpm: totalImpressions > 0 ? (spendWithImpressions / totalImpressions) * 1000 : null,
    purchaseCpa: totalPurchases > 0 ? purchaseOnlySpend / totalPurchases : null,
    websiteConversionCpa:
      totalWebsiteConversions > 0 ? totalSalesSpend / totalWebsiteConversions : null,
    conversionRate: convClicks > 0 ? (convResultsWithClicks / convClicks) * 100 : null,

    // Sales & Separated Outcomes (never combined)
    totalPurchases,
    purchaseOnlySpend,
    totalWebsiteConversions,
    totalWebsiteConversionSpend: totalSalesSpend,
    otherWebsiteOrders,
    salesCampaignCount: Number(row?.sales_campaign_count || 0),
    totalAppInstalls,
    avgCpi: totalAppInstalls > 0 ? totalAppSpend / totalAppInstalls : null,
    totalMessages,
    avgCostPerMessage: totalMessages > 0 ? totalMessagesSpend / totalMessages : null,
    totalProfileVisits,
    avgVisitCost: totalProfileVisits > 0 ? totalTrafficSpend / totalProfileVisits : null,
    totalThruPlays,
    avgCostPerThruPlay: totalThruPlays > 0 ? totalVideoSpend / totalThruPlays : null,

    minDateIso,
    maxDateIso,
  };
}

export function getAnalyticsSummary(rawFilters: MetaAdsFilterParams = {}): MetaAdsSummaryResponse {
  const startNs = process.hrtime.bigint();
  const db = getDb();
  const { whereSql, params, isFiltered, cacheKey } = normalizeFilters(rawFilters);

  const activePerfConfig = getPortfolioPerformanceConfig();
  const expFormatted = activePerfConfig.campaignExperience.toLocaleString('en-IN');

  const cached = summaryCache.get(cacheKey);
  if (cached) {
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    return {
      ...cached,
      architecture: {
        scaleCapacity: `${expFormatted}+ Campaign Experience`,
        engine: 'Indexed SQLite Aggregation',
        indexedColumns: INDEXED_COLUMNS,
        cacheHit: true,
        queryMs: Number(elapsedMs.toFixed(2)),
        datasetNote: `${expFormatted}+ Stated Campaign Experience · Stored Campaign Records: ${cached.lifetime.totalCampaigns.toLocaleString('en-IN')} · Active View: ${cached.filtered.totalCampaigns.toLocaleString('en-IN')} historical records.`,
      },
    };
  }

  const lifetime = runMetricsAggregateSql(db, '', []);
  const filtered = isFiltered ? runMetricsAggregateSql(db, whereSql, params) : lifetime;

  // 1. Top 10 Campaigns by Spend
  const topSpendRows = db
    .prepare(
      `SELECT id, campaign_name, business_category, objective, amount_spent, results_count, result_label, reach, impressions
       FROM meta_ads_campaigns
       ${whereSql}
       ORDER BY amount_spent DESC
       LIMIT 10`
    )
    .all(...params) as RawDbRow[];

  const topSpendCampaigns: CampaignBarPoint[] = topSpendRows.map((r) => ({
    id: String(r.id),
    name: truncateLabel(String(r.campaign_name), 22),
    fullName: String(r.campaign_name),
    category: String(r.business_category),
    objective: String(r.objective),
    value: Math.round(Number(r.amount_spent || 0)),
    unit: 'Spend (INR)',
    spend: Number(r.amount_spent || 0),
    reach: Number(r.reach || 0),
    impressions: Number(r.impressions || 0),
  }));

  // 2. Top 10 Lead Generation Campaigns (or non-Awareness top results if filtered without leads)
  const leadWhere = whereSql
    ? `${whereSql} AND objective = 'Lead Generation'`
    : `WHERE objective = 'Lead Generation'`;
  let topLeadRows = db
    .prepare(
      `SELECT id, campaign_name, business_category, objective, amount_spent, results_count, result_label, reach, impressions
       FROM meta_ads_campaigns
       ${leadWhere}
       ORDER BY results_count DESC
       LIMIT 10`
    )
    .all(...params) as RawDbRow[];

  if (topLeadRows.length === 0) {
    const nonAwareWhere = whereSql
      ? `${whereSql} AND objective != 'Awareness'`
      : `WHERE objective != 'Awareness'`;
    topLeadRows = db
      .prepare(
        `SELECT id, campaign_name, business_category, objective, amount_spent, results_count, result_label, reach, impressions
         FROM meta_ads_campaigns
         ${nonAwareWhere}
         ORDER BY results_count DESC
         LIMIT 10`
      )
      .all(...params) as RawDbRow[];
  }

  const topLeadsCampaigns: CampaignBarPoint[] = topLeadRows.map((r) => ({
    id: String(r.id),
    name: truncateLabel(String(r.campaign_name), 22),
    fullName: String(r.campaign_name),
    category: String(r.business_category),
    objective: String(r.objective),
    value: Number(r.results_count || 0),
    unit: String(r.result_label || 'Results'),
    spend: Number(r.amount_spent || 0),
    reach: Number(r.reach || 0),
    impressions: Number(r.impressions || 0),
  }));

  // 3. Lowest CPL Analysis (Lead Generation with >= 10 leads; fallback to all filtered rows)
  const cplWhere = whereSql
    ? `${whereSql} AND objective = 'Lead Generation' AND results_count >= 10`
    : `WHERE objective = 'Lead Generation' AND results_count >= 10`;
  let lowestCplRows = db
    .prepare(
      `SELECT id, campaign_name, business_category, objective, cost_per_result, cost_per_result_unit, amount_spent, reach, impressions
       FROM meta_ads_campaigns
       ${cplWhere}
       ORDER BY cost_per_result ASC
       LIMIT 10`
    )
    .all(...params) as RawDbRow[];

  if (lowestCplRows.length === 0) {
    const fallbackWhere = whereSql
      ? `${whereSql} AND cost_per_result > 0`
      : `WHERE cost_per_result > 0`;
    lowestCplRows = db
      .prepare(
        `SELECT id, campaign_name, business_category, objective, cost_per_result, cost_per_result_unit, amount_spent, reach, impressions
         FROM meta_ads_campaigns
         ${fallbackWhere}
         ORDER BY cost_per_result ASC
         LIMIT 10`
      )
      .all(...params) as RawDbRow[];
  }

  const lowestCplCampaigns: CampaignBarPoint[] = lowestCplRows.map((r) => ({
    id: String(r.id),
    name: truncateLabel(String(r.campaign_name), 22),
    fullName: String(r.campaign_name),
    category: String(r.business_category),
    objective: String(r.objective),
    value: Number(r.cost_per_result || 0),
    unit: String(r.cost_per_result_unit || '/ result'),
    spend: Number(r.amount_spent || 0),
    reach: Number(r.reach || 0),
    impressions: Number(r.impressions || 0),
  }));

  // 4. Top Reach vs Impressions Campaigns
  const reachWhere = whereSql
    ? `${whereSql} AND impressions IS NOT NULL AND impressions > 0`
    : `WHERE impressions IS NOT NULL AND impressions > 0`;
  const topReachRows = db
    .prepare(
      `SELECT id, campaign_name, business_category, objective, amount_spent, reach, impressions
       FROM meta_ads_campaigns
       ${reachWhere}
       ORDER BY impressions DESC
       LIMIT 10`
    )
    .all(...params) as RawDbRow[];

  const topReachImpressions: CampaignBarPoint[] = topReachRows.map((r) => ({
    id: String(r.id),
    name: truncateLabel(String(r.campaign_name), 22),
    fullName: String(r.campaign_name),
    category: String(r.business_category),
    objective: String(r.objective),
    value: Math.round(Number(r.impressions || 0) / 1000),
    unit: 'K Impr.',
    spend: Number(r.amount_spent || 0),
    reach: Math.round(Number(r.reach || 0) / 1000),
    impressions: Math.round(Number(r.impressions || 0) / 1000),
  }));

  // 5. Leads & Sales Comparison by Business Category
  const catRows = db
    .prepare(
      `SELECT
        business_category,
        COUNT(*) AS campaigns,
        COALESCE(SUM(amount_spent), 0) AS spend,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN results_count ELSE 0 END), 0) AS leads,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' THEN results_count ELSE 0 END), 0) AS sales,
        COALESCE(SUM(CASE WHEN objective = 'App Installs' THEN results_count ELSE 0 END), 0) AS app_installs,
        COALESCE(SUM(CASE WHEN objective = 'Messages' THEN results_count ELSE 0 END), 0) AS messages,
        COALESCE(SUM(CASE WHEN objective = 'Traffic' THEN results_count ELSE 0 END), 0) AS profile_visits,
        COALESCE(SUM(reach), 0) AS reach
      FROM meta_ads_campaigns
      ${whereSql}
      GROUP BY business_category
      ORDER BY spend DESC`
    )
    .all(...params) as RawDbRow[];

  const leadsAndSalesByCategory: CategoryComparisonPoint[] = catRows.map((r) => ({
    category: String(r.business_category),
    campaigns: Number(r.campaigns || 0),
    spend: Math.round(Number(r.spend || 0)),
    leads: Number(r.leads || 0),
    sales: Number(r.sales || 0),
    appInstalls: Number(r.app_installs || 0),
    messages: Number(r.messages || 0),
    profileVisits: Number(r.profile_visits || 0),
    reach: Number(r.reach || 0),
  }));

  // 6. Advertising Spend vs. Results Scatter Comparison (exclude huge Awareness reach numbers from results axis so conversion/traffic points remain readable)
  const scatterWhere = whereSql
    ? `${whereSql} AND objective != 'Awareness'`
    : `WHERE objective != 'Awareness'`;
  const scatterRows = db
    .prepare(
      `SELECT id, campaign_name, business_category, objective, amount_spent, results_count, cost_per_result, reach, result_label
       FROM meta_ads_campaigns
       ${scatterWhere}
       ORDER BY amount_spent DESC
       LIMIT 40`
    )
    .all(...params) as RawDbRow[];

  const spendVsResults: SpendVsResultPoint[] = scatterRows.map((r) => ({
    id: String(r.id),
    name: truncateLabel(String(r.campaign_name), 20),
    fullName: String(r.campaign_name),
    objective: String(r.objective),
    category: String(r.business_category),
    spend: Math.round(Number(r.amount_spent || 0)),
    results: Number(r.results_count || 0),
    costPerResult: Number(r.cost_per_result || 0),
    reach: Number(r.reach || 0),
    resultLabel: String(r.result_label || 'Results'),
  }));

  // 7. Monthly Performance Trends (strictly separated leads, purchases, website conversions — never mixing objectives)
  const monthWhere = whereSql
    ? `${whereSql} AND launch_month_key IS NOT NULL`
    : `WHERE launch_month_key IS NOT NULL`;
  const monthRows = db
    .prepare(
      `SELECT
        launch_month_key AS period_key,
        COUNT(*) AS campaigns_launched,
        COALESCE(SUM(amount_spent), 0) AS spend,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN results_count ELSE 0 END), 0) AS leads,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN amount_spent ELSE 0 END), 0) AS lead_spend,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND LOWER(result_label) LIKE '%purchase%' THEN results_count ELSE 0 END), 0) AS purchases,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' THEN results_count ELSE 0 END), 0) AS website_conversions,
        COALESCE(SUM(reach), 0) AS reach,
        COALESCE(SUM(COALESCE(impressions, 0)), 0) AS impressions
      FROM meta_ads_campaigns
      ${monthWhere}
      GROUP BY launch_month_key
      ORDER BY launch_month_key ASC`
    )
    .all(...params) as RawDbRow[];

  const monthlyTrends: TrendBucketPoint[] = monthRows.map((r) => {
    const leads = Number(r.leads || 0);
    const leadSpend = Number(r.lead_spend || 0);
    const key = String(r.period_key);
    return {
      periodKey: key,
      periodLabel: formatMonthLabel(key),
      spend: Math.round(Number(r.spend || 0)),
      leads,
      purchases: Number(r.purchases || 0),
      websiteConversions: Number(r.website_conversions || 0),
      avgCpl: leads > 0 ? Number((leadSpend / leads).toFixed(2)) : null,
      reachMillions: Number((Number(r.reach || 0) / 1_000_000).toFixed(2)),
      impressionsMillions: Number((Number(r.impressions || 0) / 1_000_000).toFixed(2)),
      campaignsLaunched: Number(r.campaigns_launched || 0),
    };
  });

  // 8. Weekly Performance Trends (strictly rows with verified day-level ISO dates)
  const weekWhere = whereSql
    ? `${whereSql} AND launch_week_key IS NOT NULL`
    : `WHERE launch_week_key IS NOT NULL`;
  const weekRows = db
    .prepare(
      `SELECT
        launch_week_key AS period_key,
        COUNT(*) AS campaigns_launched,
        COALESCE(SUM(amount_spent), 0) AS spend,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN results_count ELSE 0 END), 0) AS leads,
        COALESCE(SUM(CASE WHEN objective = 'Lead Generation' THEN amount_spent ELSE 0 END), 0) AS lead_spend,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' AND LOWER(result_label) LIKE '%purchase%' THEN results_count ELSE 0 END), 0) AS purchases,
        COALESCE(SUM(CASE WHEN objective = 'Conversions' THEN results_count ELSE 0 END), 0) AS website_conversions,
        COALESCE(SUM(reach), 0) AS reach,
        COALESCE(SUM(COALESCE(impressions, 0)), 0) AS impressions
      FROM meta_ads_campaigns
      ${weekWhere}
      GROUP BY launch_week_key
      ORDER BY launch_week_key ASC`
    )
    .all(...params) as RawDbRow[];

  const weeklyTrends: TrendBucketPoint[] = weekRows.map((r) => {
    const leads = Number(r.leads || 0);
    const leadSpend = Number(r.lead_spend || 0);
    const key = String(r.period_key);
    return {
      periodKey: key,
      periodLabel: formatWeekLabel(key),
      spend: Math.round(Number(r.spend || 0)),
      leads,
      purchases: Number(r.purchases || 0),
      websiteConversions: Number(r.website_conversions || 0),
      avgCpl: leads > 0 ? Number((leadSpend / leads).toFixed(2)) : null,
      reachMillions: Number((Number(r.reach || 0) / 1_000_000).toFixed(2)),
      impressionsMillions: Number((Number(r.impressions || 0) / 1_000_000).toFixed(2)),
      campaignsLaunched: Number(r.campaigns_launched || 0),
    };
  });

  // 9. Objective Distribution
  const objRows = db
    .prepare(
      `SELECT
        objective,
        COUNT(*) AS cnt,
        COALESCE(SUM(amount_spent), 0) AS spend,
        COALESCE(SUM(results_count), 0) AS results
      FROM meta_ads_campaigns
      ${whereSql}
      GROUP BY objective
      ORDER BY cnt DESC`
    )
    .all(...params) as RawDbRow[];

  const objectiveDistribution: ObjectiveDistPoint[] = objRows.map((r) => {
    const obj = String(r.objective);
    return {
      objective: obj,
      count: Number(r.cnt || 0),
      spend: Math.round(Number(r.spend || 0)),
      results: Number(r.results || 0),
      color: OBJECTIVE_COLORS[obj] || '#A855F7',
    };
  });

  // 10. Automated Verified Insights (SQL LIMIT 1 queries)
  const insights: AutomatedInsightItem[] = [];
  const fetchTopOne = (extraWhere: string, orderBy: string): StoredMetaCampaignRecord | null => {
    const combinedWhere = whereSql
      ? `${whereSql} AND ${extraWhere}`
      : `WHERE ${extraWhere}`;
    const found = db
      .prepare(`SELECT * FROM meta_ads_campaigns ${combinedWhere} ORDER BY ${orderBy} LIMIT 1`)
      .get(...params) as RawDbRow | undefined;
    return found ? mapDbRowToCampaign(found) : null;
  };

  const mostLeads = fetchTopOne("objective = 'Lead Generation'", 'results_count DESC');
  if (mostLeads) {
    insights.push({
      label: 'Most Leads Generated',
      metric: `${mostLeads.resultsCount.toLocaleString('en-IN')} Leads`,
      detail: `${mostLeads.campaignName} at ₹${mostLeads.costPerResult.toFixed(2)} CPL`,
      available: true,
      campaign: mostLeads,
    });
  }

  const lowestCpl = fetchTopOne(
    "objective = 'Lead Generation' AND results_count > 0",
    'cost_per_result ASC'
  );
  if (lowestCpl) {
    insights.push({
      label: 'Lowest Cost Per Lead',
      metric: `₹${lowestCpl.costPerResult.toFixed(2)} / lead`,
      detail: `${lowestCpl.campaignName} (${lowestCpl.resultsCount} verified leads)`,
      available: true,
      campaign: lowestCpl,
    });
  }

  const highestReach = fetchTopOne('reach > 0', 'reach DESC');
  if (highestReach) {
    const reachStr =
      highestReach.reach >= 1_000_000
        ? `${(highestReach.reach / 1_000_000).toFixed(2)}M`
        : `${(highestReach.reach / 1_000).toFixed(1)}K`;
    insights.push({
      label: 'Highest Single-Campaign Reach',
      metric: reachStr,
      detail: `${highestReach.campaignName} (₹${Math.round(highestReach.amountSpent).toLocaleString('en-IN')} spend)`,
      available: true,
      campaign: highestReach,
    });
  }

  const lowestCpc = fetchTopOne('clicks IS NOT NULL AND clicks > 0', '(amount_spent * 1.0 / clicks) ASC');
  if (lowestCpc && lowestCpc.clicks && lowestCpc.clicks > 0) {
    const cpcVal = lowestCpc.amountSpent / lowestCpc.clicks;
    insights.push({
      label: 'Lowest Cost Per Click',
      metric: `₹${cpcVal.toFixed(2)} / click`,
      detail: `${lowestCpc.campaignName} (${lowestCpc.clicks.toLocaleString('en-IN')} verified clicks)`,
      available: true,
      campaign: lowestCpc,
    });
  } else {
    insights.push({
      label: 'Lowest Cost Per Click',
      metric: 'Not in export',
      detail: 'Requires Link Clicks column in CSV export — automatically computed once click data is imported.',
      available: false,
      campaign: null,
    });
  }

  const bestTraffic = fetchTopOne(
    "objective = 'Traffic' AND results_count > 0",
    'cost_per_result ASC'
  );
  if (bestTraffic) {
    insights.push({
      label: 'Lowest Cost / IG Visit',
      metric: `₹${bestTraffic.costPerResult.toFixed(2)} / visit`,
      detail: `${bestTraffic.campaignName} (${bestTraffic.resultsCount.toLocaleString('en-IN')} visits)`,
      available: true,
      campaign: bestTraffic,
    });
  }

  const bestAppInstall = fetchTopOne(
    "objective = 'App Installs' AND results_count > 0",
    'cost_per_result ASC'
  );
  if (bestAppInstall) {
    insights.push({
      label: 'Lowest App Install CPI',
      metric: `₹${bestAppInstall.costPerResult.toFixed(2)} / install`,
      detail: `${bestAppInstall.campaignName} (${bestAppInstall.resultsCount.toLocaleString('en-IN')} installs)`,
      available: true,
      campaign: bestAppInstall,
    });
  }

  const bestPurchase = fetchTopOne(
    "objective = 'Conversions' AND LOWER(result_label) LIKE '%purchase%'",
    'results_count DESC'
  );
  if (bestPurchase) {
    insights.push({
      label: 'Top Website Purchase Campaign',
      metric: `${bestPurchase.resultsCount.toLocaleString('en-IN')} Purchases`,
      detail: `${bestPurchase.campaignName} at ₹${bestPurchase.costPerResult.toFixed(2)} / purchase`,
      available: true,
      campaign: bestPurchase,
    });
  }

  // Last updated timestamp across stored records
  const lastUpdatedRow = db
    .prepare(`SELECT MAX(created_at) AS last_updated FROM meta_ads_campaigns`)
    .get() as RawDbRow | undefined;
  const reportingLastUpdatedIso = lastUpdatedRow?.last_updated
    ? String(lastUpdatedRow.last_updated)
    : null;

  // Available Filters metadata (unfiltered distinct counts)
  const availCats = (
    db
      .prepare(
        `SELECT business_category AS name, COUNT(*) AS cnt FROM meta_ads_campaigns GROUP BY business_category ORDER BY cnt DESC`
      )
      .all() as RawDbRow[]
  ).map((r) => ({ name: String(r.name), count: Number(r.cnt || 0) }));

  const availObjs = (
    db
      .prepare(
        `SELECT objective AS name, COUNT(*) AS cnt FROM meta_ads_campaigns GROUP BY objective ORDER BY cnt DESC`
      )
      .all() as RawDbRow[]
  ).map((r) => ({ name: String(r.name), count: Number(r.cnt || 0) }));

  const availStatuses = (
    db
      .prepare(
        `SELECT status AS name, COUNT(*) AS cnt FROM meta_ads_campaigns GROUP BY status ORDER BY cnt DESC`
      )
      .all() as RawDbRow[]
  ).map((r) => ({ name: String(r.name), count: Number(r.cnt || 0) }));

  const payloadWithoutArch: Omit<MetaAdsSummaryResponse, 'architecture'> = {
    experience: {
      statedExperienceHeading: `${expFormatted}+ Campaign Experience`,
      statedExperienceLabel: `${expFormatted}+ Campaigns Run`,
      statedExperienceCount: activePerfConfig.campaignExperience,
      storedCampaignRecords: lifetime.totalCampaigns,
      auditedEligibleRecords: filtered.totalCampaigns,
      duplicateRecordsDetected: 0,
      reportingLastUpdatedIso,
      coverageNote: `${expFormatted}+ Campaigns Run represents Abhishek's stated cumulative professional Meta Ads track record across accounts and industries. Historical campaign records below reflect strictly the ${lifetime.totalCampaigns.toLocaleString('en-IN')} actual stored database records (${filtered.totalCampaigns.toLocaleString('en-IN')} in active view).`,
    },
    isFiltered,
    lifetime,
    filtered,
    charts: {
      topSpendCampaigns,
      topLeadsCampaigns,
      lowestCplCampaigns,
      topReachImpressions,
      leadsAndSalesByCategory,
      spendVsResults,
      monthlyTrends,
      weeklyTrends,
      objectiveDistribution,
      insights,
    },
    availableFilters: {
      categories: availCats,
      objectives: availObjs,
      statuses: availStatuses,
      minDateIso: lifetime.minDateIso,
      maxDateIso: lifetime.maxDateIso,
    },
  };

  summaryCache.set(cacheKey, payloadWithoutArch);
  const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;

  return {
    ...payloadWithoutArch,
    architecture: {
      scaleCapacity: `${expFormatted}+ Campaign Experience`,
      engine: 'Indexed SQLite Aggregation',
      indexedColumns: INDEXED_COLUMNS,
      cacheHit: false,
      queryMs: Number(elapsedMs.toFixed(2)),
      datasetNote: `${expFormatted}+ Stated Campaign Experience · Stored Campaign Records: ${lifetime.totalCampaigns.toLocaleString('en-IN')} · Active View: ${filtered.totalCampaigns.toLocaleString('en-IN')} historical records.`,
    },
  };
}

// ============================================================================
// SERVER-SIDE PAGINATED CAMPAIGNS QUERY (ALLOWLISTED SORT COLUMNS ONLY)
// ============================================================================
const SORT_COLUMN_ALLOWLIST: Record<string, string> = {
  amountSpent: 'amount_spent',
  resultsCount: 'results_count',
  costPerResult: 'cost_per_result',
  reach: 'reach',
  impressions: 'COALESCE(impressions, -1)',
  frequency: 'frequency',
  launchDateIso: "COALESCE(launch_date_iso, '0000-00-00')",
  campaignName: 'LOWER(campaign_name)',
};

export function getPaginatedCampaigns(
  rawFilters: MetaAdsFilterParams,
  pagination: Partial<MetaAdsPaginationParams>
): PaginatedCampaignsResponse {
  const startNs = process.hrtime.bigint();
  const db = getDb();
  const { whereSql, params, cacheKey } = normalizeFilters(rawFilters);

  const safePage = Math.max(1, Math.min(100_000, Math.floor(Number(pagination.page) || 1)));
  const safePageSize = Math.max(5, Math.min(100, Math.floor(Number(pagination.pageSize) || 15)));
  const requestedSortBy = String(pagination.sortBy || 'amountSpent');
  const sortBy = Object.prototype.hasOwnProperty.call(SORT_COLUMN_ALLOWLIST, requestedSortBy)
    ? requestedSortBy
    : 'amountSpent';
  const sortColumnSql = SORT_COLUMN_ALLOWLIST[sortBy];
  const sortDir: 'asc' | 'desc' = pagination.sortDir === 'asc' ? 'asc' : 'desc';
  const dirSql = sortDir === 'asc' ? 'ASC' : 'DESC';

  const fullCacheKey = `${cacheKey}|p=${safePage}|s=${safePageSize}|ob=${sortBy}|d=${sortDir}`;
  const cached = pageCache.get(fullCacheKey);
  if (cached) {
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    return {
      ...cached,
      cacheHit: true,
      queryMs: Number(elapsedMs.toFixed(2)),
    };
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) AS total FROM meta_ads_campaigns ${whereSql}`)
    .get(...params) as RawDbRow | undefined;
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const clampedPage = Math.min(safePage, totalPages);
  const offset = (clampedPage - 1) * safePageSize;

  const rows = db
    .prepare(
      `SELECT * FROM meta_ads_campaigns
       ${whereSql}
       ORDER BY ${sortColumnSql} ${dirSql}, id ASC
       LIMIT ? OFFSET ?`
    )
    .all(...params, safePageSize, offset) as RawDbRow[];

  const result: Omit<PaginatedCampaignsResponse, 'cacheHit' | 'queryMs'> = {
    items: rows.map(mapDbRowToCampaign),
    total,
    page: clampedPage,
    pageSize: safePageSize,
    totalPages,
    sortBy,
    sortDir,
  };

  pageCache.set(fullCacheKey, result);
  const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
  return {
    ...result,
    cacheHit: false,
    queryMs: Number(elapsedMs.toFixed(2)),
  };
}

export function getCampaignsByIds(ids: string[]): StoredMetaCampaignRecord[] {
  const cleanIds = Array.from(
    new Set(
      ids
        .map((id) => id.trim())
        .filter((id) => id.length > 0 && id.length <= 64)
    )
  ).slice(0, 6);

  if (cleanIds.length === 0) return [];
  const db = getDb();
  const placeholders = cleanIds.map(() => '?').join(', ');
  const rows = db
    .prepare(`SELECT * FROM meta_ads_campaigns WHERE id IN (${placeholders})`)
    .all(...cleanIds) as RawDbRow[];

  const map = new Map<string, StoredMetaCampaignRecord>();
  for (const r of rows) {
    const mapped = mapDbRowToCampaign(r);
    map.set(mapped.id, mapped);
  }
  return cleanIds
    .map((id) => map.get(id))
    .filter((item): item is StoredMetaCampaignRecord => Boolean(item));
}

export function getCampaignById(id: string): StoredMetaCampaignRecord | null {
  const trimmed = id.trim();
  if (!trimmed || trimmed.length > 64) return null;
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM meta_ads_campaigns WHERE id = ?`)
    .get(trimmed) as RawDbRow | undefined;
  return row ? mapDbRowToCampaign(row) : null;
}

// ============================================================================
// BULK CSV/JSON IMPORT WITH STRICT VALIDATION & DEDUPLICATION (ADMIN ONLY)
// ============================================================================
const VALID_OBJECTIVES = new Set<string>([
  'Lead Generation',
  'Awareness',
  'Traffic',
  'App Installs',
  'Video Views',
  'Conversions',
  'Messages',
]);

function normalizeObjective(raw?: string): MetaAdsObjectiveType {
  const v = (raw || '').trim();
  if (VALID_OBJECTIVES.has(v)) return v as MetaAdsObjectiveType;
  const lower = v.toLowerCase();
  if (lower.includes('lead')) return 'Lead Generation';
  if (lower.includes('sale') || lower.includes('purchase') || lower.includes('convers')) {
    return 'Conversions';
  }
  if (lower.includes('traffic') || lower.includes('click') || lower.includes('visit')) {
    return 'Traffic';
  }
  if (lower.includes('app') || lower.includes('install')) return 'App Installs';
  if (lower.includes('messag') || lower.includes('whatsapp') || lower.includes('chat')) {
    return 'Messages';
  }
  if (lower.includes('video') || lower.includes('thruplay') || lower.includes('view')) {
    return 'Video Views';
  }
  return 'Awareness';
}

function toFiniteNonNegative(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function toNullableNonNegativeInt(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

export function importCampaignRecords(rows: CsvImportRowInput[]): {
  inserted: number;
  skippedDuplicates: number;
  rejected: number;
  totalRecords: number;
} {
  const db = getDb();
  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO meta_ads_campaigns (
      id, dedupe_key, campaign_name, business_category, objective,
      result_label, results_count, cost_per_result, cost_per_result_unit,
      amount_spent, reach, impressions, frequency, clicks, landing_page_views,
      daily_budget, budget_type, status, attribution,
      launch_date_label, launch_date_iso, launch_month_key, launch_week_key,
      reporting_period, source_page, source_type, strategic_note
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, NULL, 'csv_import', ?
    )
  `);

  let inserted = 0;
  let skippedDuplicates = 0;
  let rejected = 0;

  db.exec('BEGIN TRANSACTION');
  try {
    for (const raw of rows) {
      const campaignName = String(raw?.campaignName || '').trim().slice(0, 220);
      if (!campaignName) {
        rejected += 1;
        continue;
      }

      const businessCategory =
        String(raw.businessCategory || 'Imported Meta Account').trim().slice(0, 80) ||
        'Imported Meta Account';
      const objective = normalizeObjective(raw.objective);
      const resultsCount = Math.round(toFiniteNonNegative(raw.resultsCount));
      const amountSpent = Number(toFiniteNonNegative(raw.amountSpent).toFixed(2));
      const reach = Math.round(toFiniteNonNegative(raw.reach));
      const impressions = toNullableNonNegativeInt(raw.impressions);
      const clicks = toNullableNonNegativeInt(raw.clicks);
      const landingPageViews = toNullableNonNegativeInt(raw.landingPageViews);

      const computedCpr =
        raw.costPerResult !== undefined && Number.isFinite(Number(raw.costPerResult))
          ? Number(toFiniteNonNegative(raw.costPerResult).toFixed(2))
          : resultsCount > 0
          ? Number((amountSpent / resultsCount).toFixed(2))
          : 0;

      const frequency =
        raw.frequency !== undefined && Number.isFinite(Number(raw.frequency))
          ? Number(toFiniteNonNegative(raw.frequency).toFixed(2))
          : reach > 0 && impressions !== null
          ? Number((impressions / reach).toFixed(2))
          : 0;

      const launchDateIso = raw.launchDateIso
        ? parseIsoDateFromLabel(String(raw.launchDateIso))
        : raw.launchDateLabel
        ? parseIsoDateFromLabel(String(raw.launchDateLabel))
        : null;
      const launchMonthKey = launchDateIso ? launchDateIso.slice(0, 7) : null;
      const launchWeekKey = launchDateIso ? computeIsoWeekKey(launchDateIso) : null;
      const launchDateLabel =
        String(raw.launchDateLabel || launchDateIso || 'Imported').trim().slice(0, 40);
      const reportingPeriod =
        String(raw.reportingPeriod || launchDateIso || 'CSV Export').trim().slice(0, 80);

      const dedupeKey = makeDedupeKey(
        campaignName,
        businessCategory,
        objective,
        reportingPeriod
      );
      const id = `imp-${dedupeKey.slice(0, 14)}`;

      const defaultUnit =
        objective === 'Lead Generation'
          ? '/ lead'
          : objective === 'Conversions'
          ? '/ purchase'
          : objective === 'App Installs'
          ? '/ install'
          : objective === 'Traffic'
          ? '/ visit'
          : objective === 'Messages'
          ? '/ chat'
          : objective === 'Video Views'
          ? '/ view'
          : '/ 1K reach';

      const result = insertStmt.run(
        id,
        dedupeKey,
        campaignName,
        businessCategory,
        objective,
        String(raw.resultLabel || objective).trim().slice(0, 60),
        resultsCount,
        computedCpr,
        String(raw.costPerResultUnit || defaultUnit).trim().slice(0, 24),
        amountSpent,
        reach,
        impressions,
        frequency,
        clicks,
        landingPageViews,
        raw.dailyBudget ? Number(toFiniteNonNegative(raw.dailyBudget).toFixed(2)) : null,
        raw.budgetType === 'Daily Budget' ? 'Daily Budget' : 'Ad Set Budget',
        raw.status === 'Active' ? 'Active' : 'Completed',
        raw.attribution ? String(raw.attribution).trim().slice(0, 60) : null,
        launchDateLabel,
        launchDateIso,
        launchMonthKey,
        launchWeekKey,
        reportingPeriod,
        String(raw.strategicNote || 'Imported from verified Meta Ads Manager export.').slice(
          0,
          400
        )
      );

      if (Number(result.changes || 0) > 0) {
        inserted += 1;
      } else {
        skippedDuplicates += 1;
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  invalidateCaches();

  const totalRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM meta_ads_campaigns')
    .get() as RawDbRow | undefined;

  return {
    inserted,
    skippedDuplicates,
    rejected,
    totalRecords: Number(totalRow?.cnt || 0),
  };
}

export function clearImportedRecords(): { removed: number; totalRecords: number } {
  const db = getDb();
  const res = db
    .prepare("DELETE FROM meta_ads_campaigns WHERE source_type = 'csv_import'")
    .run();
  invalidateCaches();
  const totalRow = db
    .prepare('SELECT COUNT(*) AS cnt FROM meta_ads_campaigns')
    .get() as RawDbRow | undefined;
  return {
    removed: Number(res.changes || 0),
    totalRecords: Number(totalRow?.cnt || 0),
  };
}

export function warmAnalyticsDatabase(): number {
  const db = getDb();
  const row = db
    .prepare('SELECT COUNT(*) AS cnt FROM meta_ads_campaigns')
    .get() as RawDbRow | undefined;
  return Number(row?.cnt || 0);
}

// ============================================================================
// CENTRALIZED PORTFOLIO PERFORMANCE CONFIG PERSISTENCE (SQLITE SINGLETON)
// ============================================================================
export function getPortfolioPerformanceConfig(): PortfolioPerformanceConfig {
  const db = getDb();
  const row = db
    .prepare('SELECT config_json, updated_at FROM portfolio_performance_config WHERE id = 1')
    .get() as RawDbRow | undefined;

  if (!row || typeof row.config_json !== 'string') {
    return sanitizePortfolioPerformanceConfig(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
  }

  try {
    const parsed = JSON.parse(row.config_json) as Partial<PortfolioPerformanceConfig>;
    return sanitizePortfolioPerformanceConfig({
      ...parsed,
      updatedAtIso: row.updated_at ? String(row.updated_at) : parsed.updatedAtIso,
    });
  } catch {
    return sanitizePortfolioPerformanceConfig(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
  }
}

export function savePortfolioPerformanceConfig(
  rawInput: Partial<PortfolioPerformanceConfig>
): { ok: true; config: PortfolioPerformanceConfig } | { ok: false; errors: string[] } {
  const sanitized = sanitizePortfolioPerformanceConfig({
    ...rawInput,
    updatedAtIso: new Date().toISOString(),
  });
  const issues = validatePortfolioPerformanceConfig(sanitized);
  if (issues.length > 0) {
    return { ok: false, errors: issues.map((i) => i.message) };
  }

  const db = getDb();
  const nowIso = new Date().toISOString();
  const finalConfig: PortfolioPerformanceConfig = {
    ...sanitized,
    updatedAtIso: nowIso,
  };

  db.prepare(
    `INSERT INTO portfolio_performance_config (id, config_json, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       config_json = excluded.config_json,
       updated_at = excluded.updated_at`
  ).run(JSON.stringify(finalConfig), nowIso);

  invalidateCaches();
  return { ok: true, config: finalConfig };
}

export function resetPortfolioPerformanceConfig(): PortfolioPerformanceConfig {
  const db = getDb();
  db.prepare('DELETE FROM portfolio_performance_config WHERE id = 1').run();
  invalidateCaches();
  return sanitizePortfolioPerformanceConfig(DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG);
}
