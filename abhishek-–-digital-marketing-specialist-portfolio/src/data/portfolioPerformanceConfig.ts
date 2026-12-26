// ============================================================================
// CENTRALIZED PORTFOLIO PERFORMANCE CONFIGURATION & CALCULATION ENGINE
// Single source of truth for Abhishek – Digital Marketing Specialist.
// Clearly separates:
//   1. Stated Professional Experience (50+ Clients, 50,000+ Campaigns, 4+ Yrs)
//   2. Illustrative Projected Performance Model (₹4.80 Cr planning projection)
//   3. Actual Historical Stored Campaign Records (kept strictly separate in SQLite)
// ============================================================================

export const PROJECTION_DISCLOSURE_TEXT =
  'Illustrative performance projection based on stated business assumptions, estimated campaign budgets and planning benchmarks. Figures are not independently verified historical campaign results.';

export const REACH_OVERLAP_DISCLOSURE_TEXT =
  'Estimated cumulative campaign reach across multiple campaigns. Audiences may overlap across campaigns and reporting windows; this is not deduplicated unique people reached.';

export const INVESTMENT_MODEL_ASSUMPTION_NOTE =
  'Planning projection assumes stated active clients maintain the average monthly advertising spend across the assumed active client period — an illustrative planning model, not an independently verified billing record.';

export type ObjectiveKey =
  | 'leadGeneration'
  | 'brandAwareness'
  | 'traffic'
  | 'appInstalls'
  | 'salesConversion';

export interface BudgetAllocationConfig {
  leadGenerationPct: number;
  brandAwarenessPct: number;
  trafficPct: number;
  appInstallsPct: number;
  salesConversionPct: number;
}

export interface PortfolioPerformanceConfig {
  // Stated Business Experience (separate from database records & projected numbers)
  clientsServed: number;
  campaignExperience: number;
  experienceYears: number;

  // Planning Investment Assumptions
  monthlyAdSpendPerClient: number;
  activeMonthsAssumption: number;
  projectedTotalAdSpend: number;

  // Objective Budget Allocation Percentages (must sum to 100%)
  budgetAllocation: BudgetAllocationConfig;

  // Projected Performance Benchmarks
  projectedLeads: number;
  projectedCPL: number;
  projectedSales: number;
  projectedAppInstalls: number;
  projectedTrafficClicks: number;

  // Awareness & Overall Blended Impressions / Cumulative Reach Assumptions
  awarenessAssumedCpm: number;
  projectedImpressions: number;
  projectedCumulativeReachMin: number;
  projectedCumulativeReachMax: number;

  // Explicit 4-year illustrative forecast pacing weights (must sum to 100%)
  fourYearForecastWeights: [number, number, number, number];
  updatedAtIso?: string;
}

export const DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG: PortfolioPerformanceConfig = {
  clientsServed: 50,
  campaignExperience: 50000,
  experienceYears: 4,
  monthlyAdSpendPerClient: 20000,
  activeMonthsAssumption: 48,
  projectedTotalAdSpend: 48000000,
  budgetAllocation: {
    leadGenerationPct: 60,
    brandAwarenessPct: 15,
    trafficPct: 10,
    appInstallsPct: 5,
    salesConversionPct: 10,
  },
  projectedLeads: 192000,
  projectedCPL: 150,
  projectedSales: 8000,
  projectedAppInstalls: 96000,
  projectedTrafficClicks: 400000,
  // Explicitly configured Awareness CPM assumption (separate scope from overall blended CPM)
  awarenessAssumedCpm: 40,
  projectedImpressions: 400000000,
  projectedCumulativeReachMin: 120000000,
  projectedCumulativeReachMax: 160000000,
  fourYearForecastWeights: [15, 22, 29, 34],
  updatedAtIso: '2026-12-15T00:00:00.000Z',
};

export interface ObjectiveAllocationSummary {
  key: ObjectiveKey;
  label: string;
  shortLabel: string;
  allocationPct: number;
  budget: number;
  projectedResultValue: number;
  projectedResultUnit: string;
  projectedResultFormatted: string;
  costMetricLabel: string;
  costMetricValue: number;
  costMetricFormatted: string;
  color: string;
  scopeNote: string;
}

export interface FourYearForecastPoint {
  yearLabel: string;
  weightPct: number;
  projectedSpend: number;
  projectedLeads: number;
  projectedSales: number;
  projectedAppInstalls: number;
  projectedTrafficClicks: number;
  projectedImpressions: number;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ComputedPortfolioPerformance {
  config: PortfolioPerformanceConfig;
  isValid: boolean;
  validationIssues: ValidationIssue[];

  // Investment & Allocation Totals (derived via formulas)
  modelDerivedTotalSpend: number;
  totalAdvertisingSpend: number;
  allocationSumPct: number;
  leadGenerationSpend: number;
  brandAwarenessSpend: number;
  trafficSpend: number;
  appInstallsSpend: number;
  salesConversionSpend: number;

  // Derived Unit Efficiency Metrics (strictly formula-computed, never hardcoded)
  leadGenerationCpl: number;
  salesCpa: number;
  appInstallCpi: number;
  trafficCpc: number;
  awarenessAssumedCpm: number;
  awarenessProjectedImpressions: number;
  blendedCpm: number;
  blendedCostPerImpression: number;

  // Cumulative Reach & Implied Blended Frequency Range
  cumulativeReachMin: number;
  cumulativeReachMax: number;
  cumulativeReachMidpoint: number;
  impliedFrequencyMin: number;
  impliedFrequencyMax: number;

  // Structured Objective Array (powers all charts, cards & breakdowns identically)
  objectives: ObjectiveAllocationSummary[];

  // Explicitly labelled Illustrative 4-Year Forecast
  fourYearForecast: FourYearForecastPoint[];

  // Consistent Indian-notation display formatters
  formatted: {
    clientsServed: string;
    campaignExperience: string;
    experienceYears: string;
    monthlySpendPerClient: string;
    totalSpendShort: string;
    totalSpendFull: string;
    leadGenSpendShort: string;
    awarenessSpendShort: string;
    trafficSpendShort: string;
    appInstallsSpendShort: string;
    salesSpendShort: string;
    projectedLeads: string;
    leadGenCpl: string;
    projectedSales: string;
    salesCpa: string;
    projectedAppInstalls: string;
    appInstallCpi: string;
    projectedTrafficClicks: string;
    trafficCpc: string;
    awarenessImpressionsShort: string;
    awarenessCpm: string;
    totalImpressionsShort: string;
    blendedCpm: string;
    cumulativeReachRangeShort: string;
  };
}

// ============================================================================
// INDIAN CURRENCY & NUMBER FORMATTING UTILITIES
// ============================================================================
export function formatIndianCurrency(amount: number, decimals = 0): string {
  if (!Number.isFinite(amount)) return '₹0';
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatIndianCurrencyCompact(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10_000_000) {
    const cr = abs / 10_000_000;
    return `${sign}₹${cr.toFixed(2)} Crore`;
  }
  if (abs >= 100_000) {
    const lakh = abs / 100_000;
    const formatted = Number.isInteger(Number(lakh.toFixed(2)))
      ? lakh.toFixed(0)
      : lakh.toFixed(2).replace(/0$/, '');
    return `${sign}₹${formatted} Lakh`;
  }
  return `${sign}${formatIndianCurrency(abs, 0)}`;
}

export function formatIndianCurrencyShort(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10_000_000) {
    return `${sign}₹${(abs / 10_000_000).toFixed(2)} Cr`;
  }
  if (abs >= 100_000) {
    const lakh = abs / 100_000;
    const formatted = Number.isInteger(Number(lakh.toFixed(2)))
      ? lakh.toFixed(0)
      : lakh.toFixed(1);
    return `${sign}₹${formatted}L`;
  }
  return `${sign}${formatIndianCurrency(abs, 0)}`;
}

export function formatIndianCountCompact(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs >= 10_000_000) {
    const cr = abs / 10_000_000;
    const label = Math.abs(cr - Math.round(cr)) < 0.005 ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, '');
    return `${label} Crore`;
  }
  if (abs >= 100_000) {
    return abs.toLocaleString('en-IN');
  }
  return Math.round(abs).toLocaleString('en-IN');
}

export function formatIndianReachRange(minVal: number, maxVal: number): string {
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) return '—';
  if (minVal >= 10_000_000 && maxVal >= 10_000_000) {
    const minCr = minVal / 10_000_000;
    const maxCr = maxVal / 10_000_000;
    const fmt = (n: number) =>
      Math.abs(n - Math.round(n)) < 0.01 ? String(Math.round(n)) : n.toFixed(1);
    return `${fmt(minCr)}–${fmt(maxCr)} Crore`;
  }
  return `${minVal.toLocaleString('en-IN')}–${maxVal.toLocaleString('en-IN')}`;
}

export function formatCostMetric(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '—';
  const isWhole = Math.abs(value - Math.round(value)) < 0.005;
  return formatIndianCurrency(value, isWhole ? 0 : 2);
}

// ============================================================================
// STRICT VALIDATION & NORMALIZATION
// ============================================================================
function toPositiveNumber(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function toNonNegativeNumber(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function sanitizePortfolioPerformanceConfig(
  raw: Partial<PortfolioPerformanceConfig> | null | undefined
): PortfolioPerformanceConfig {
  const base = DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG;
  if (!raw || typeof raw !== 'object') {
    return {
      ...base,
      budgetAllocation: { ...base.budgetAllocation },
      fourYearForecastWeights: [...base.fourYearForecastWeights] as [number, number, number, number],
    };
  }

  const clientsServed = Math.round(toPositiveNumber(raw.clientsServed, base.clientsServed));
  const campaignExperience = Math.round(
    toPositiveNumber(raw.campaignExperience, base.campaignExperience)
  );
  const experienceYears = Math.round(toPositiveNumber(raw.experienceYears, base.experienceYears));
  const monthlyAdSpendPerClient = Math.round(
    toPositiveNumber(raw.monthlyAdSpendPerClient, base.monthlyAdSpendPerClient)
  );
  const activeMonthsAssumption = Math.round(
    toPositiveNumber(raw.activeMonthsAssumption, base.activeMonthsAssumption)
  );

  // Derived automatically from clients × monthly spend × active months
  const projectedTotalAdSpend =
    clientsServed * monthlyAdSpendPerClient * activeMonthsAssumption;

  const rawAlloc = raw.budgetAllocation || base.budgetAllocation;
  const budgetAllocation: BudgetAllocationConfig = {
    leadGenerationPct: toNonNegativeNumber(
      rawAlloc.leadGenerationPct,
      base.budgetAllocation.leadGenerationPct
    ),
    brandAwarenessPct: toNonNegativeNumber(
      rawAlloc.brandAwarenessPct,
      base.budgetAllocation.brandAwarenessPct
    ),
    trafficPct: toNonNegativeNumber(rawAlloc.trafficPct, base.budgetAllocation.trafficPct),
    appInstallsPct: toNonNegativeNumber(
      rawAlloc.appInstallsPct,
      base.budgetAllocation.appInstallsPct
    ),
    salesConversionPct: toNonNegativeNumber(
      rawAlloc.salesConversionPct,
      base.budgetAllocation.salesConversionPct
    ),
  };

  const leadGenSpend = (projectedTotalAdSpend * budgetAllocation.leadGenerationPct) / 100;
  const projectedLeads = Math.round(toPositiveNumber(raw.projectedLeads, base.projectedLeads));
  const projectedCPL =
    projectedLeads > 0 ? Number((leadGenSpend / projectedLeads).toFixed(2)) : base.projectedCPL;
  const projectedSales = Math.round(toPositiveNumber(raw.projectedSales, base.projectedSales));
  const projectedAppInstalls = Math.round(
    toPositiveNumber(raw.projectedAppInstalls, base.projectedAppInstalls)
  );
  const projectedTrafficClicks = Math.round(
    toPositiveNumber(raw.projectedTrafficClicks, base.projectedTrafficClicks)
  );
  const awarenessAssumedCpm = toPositiveNumber(raw.awarenessAssumedCpm, base.awarenessAssumedCpm);
  const projectedImpressions = Math.round(
    toPositiveNumber(raw.projectedImpressions, base.projectedImpressions)
  );
  const rawMinReach = Math.round(
    toPositiveNumber(raw.projectedCumulativeReachMin, base.projectedCumulativeReachMin)
  );
  const rawMaxReach = Math.round(
    toPositiveNumber(raw.projectedCumulativeReachMax, base.projectedCumulativeReachMax)
  );
  const projectedCumulativeReachMin = Math.min(rawMinReach, rawMaxReach);
  const projectedCumulativeReachMax = Math.max(rawMinReach, rawMaxReach);

  let fourYearForecastWeights: [number, number, number, number] = [
    ...base.fourYearForecastWeights,
  ] as [number, number, number, number];
  if (
    Array.isArray(raw.fourYearForecastWeights) &&
    raw.fourYearForecastWeights.length === 4 &&
    raw.fourYearForecastWeights.every((w) => Number.isFinite(Number(w)) && Number(w) >= 0)
  ) {
    const sum = raw.fourYearForecastWeights.reduce((acc, w) => acc + Number(w), 0);
    if (Math.abs(sum - 100) <= 0.01) {
      fourYearForecastWeights = [
        Number(raw.fourYearForecastWeights[0]),
        Number(raw.fourYearForecastWeights[1]),
        Number(raw.fourYearForecastWeights[2]),
        Number(raw.fourYearForecastWeights[3]),
      ];
    }
  }

  return {
    clientsServed,
    campaignExperience,
    experienceYears,
    monthlyAdSpendPerClient,
    activeMonthsAssumption,
    projectedTotalAdSpend,
    budgetAllocation,
    projectedLeads,
    projectedCPL,
    projectedSales,
    projectedAppInstalls,
    projectedTrafficClicks,
    awarenessAssumedCpm,
    projectedImpressions,
    projectedCumulativeReachMin,
    projectedCumulativeReachMax,
    fourYearForecastWeights,
    updatedAtIso:
      typeof raw.updatedAtIso === 'string' && raw.updatedAtIso.length > 0
        ? raw.updatedAtIso
        : base.updatedAtIso,
  };
}

export function validatePortfolioPerformanceConfig(
  config: PortfolioPerformanceConfig
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!Number.isFinite(config.clientsServed) || config.clientsServed < 1) {
    issues.push({ field: 'clientsServed', message: 'Clients served must be at least 1.' });
  }
  if (!Number.isFinite(config.campaignExperience) || config.campaignExperience < 1) {
    issues.push({
      field: 'campaignExperience',
      message: 'Stated campaign experience must be a positive number.',
    });
  }
  if (!Number.isFinite(config.experienceYears) || config.experienceYears < 1) {
    issues.push({ field: 'experienceYears', message: 'Experience years must be at least 1.' });
  }
  if (!Number.isFinite(config.monthlyAdSpendPerClient) || config.monthlyAdSpendPerClient <= 0) {
    issues.push({
      field: 'monthlyAdSpendPerClient',
      message: 'Average monthly ad spend per client must be greater than ₹0.',
    });
  }
  if (!Number.isFinite(config.activeMonthsAssumption) || config.activeMonthsAssumption < 1) {
    issues.push({
      field: 'activeMonthsAssumption',
      message: 'Assumed active client period must be at least 1 month.',
    });
  }

  const alloc = config.budgetAllocation;
  const allocSum =
    alloc.leadGenerationPct +
    alloc.brandAwarenessPct +
    alloc.trafficPct +
    alloc.appInstallsPct +
    alloc.salesConversionPct;
  if (Math.abs(allocSum - 100) > 0.01) {
    issues.push({
      field: 'budgetAllocation',
      message: `Budget allocation percentages must total 100% (currently ${allocSum.toFixed(1)}%).`,
    });
  }

  const positiveChecks: Array<[keyof PortfolioPerformanceConfig, string]> = [
    ['projectedLeads', 'Projected leads'],
    ['projectedSales', 'Projected sales'],
    ['projectedAppInstalls', 'Projected app installs'],
    ['projectedTrafficClicks', 'Projected traffic clicks'],
    ['awarenessAssumedCpm', 'Awareness CPM assumption'],
    ['projectedImpressions', 'Projected total impressions'],
    ['projectedCumulativeReachMin', 'Estimated cumulative reach (min)'],
    ['projectedCumulativeReachMax', 'Estimated cumulative reach (max)'],
  ];

  for (const [key, label] of positiveChecks) {
    const val = Number(config[key]);
    if (!Number.isFinite(val) || val <= 0) {
      issues.push({ field: String(key), message: `${label} must be greater than 0.` });
    }
  }

  if (config.projectedCumulativeReachMin > config.projectedCumulativeReachMax) {
    issues.push({
      field: 'projectedCumulativeReachMin',
      message: 'Minimum cumulative reach cannot exceed maximum cumulative reach.',
    });
  }

  const weightSum = config.fourYearForecastWeights.reduce((acc, n) => acc + n, 0);
  if (Math.abs(weightSum - 100) > 0.01) {
    issues.push({
      field: 'fourYearForecastWeights',
      message: `4-year illustrative forecast weights must total 100% (currently ${weightSum.toFixed(1)}%).`,
    });
  }

  return issues;
}

// ============================================================================
// CENTRALIZED AUTOMATIC CALCULATION ENGINE
// All derived KPIs, allocations, costs, impressions & chart series are computed
// exclusively here — zero duplicate or hardcoded calculation formulas in UI.
// ============================================================================
export function computePortfolioPerformance(
  rawConfig: PortfolioPerformanceConfig = DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG
): ComputedPortfolioPerformance {
  const validationIssues = validatePortfolioPerformanceConfig(rawConfig);
  const isValid = validationIssues.length === 0;

  // Model investment derived directly from clients × monthly spend × active months
  const modelDerivedTotalSpend =
    rawConfig.clientsServed *
    rawConfig.monthlyAdSpendPerClient *
    rawConfig.activeMonthsAssumption;

  const alloc = rawConfig.budgetAllocation;
  const allocationSumPct =
    alloc.leadGenerationPct +
    alloc.brandAwarenessPct +
    alloc.trafficPct +
    alloc.appInstallsPct +
    alloc.salesConversionPct;

  // Individual objective budgets derived from allocation percentages
  const leadGenerationSpend = (modelDerivedTotalSpend * alloc.leadGenerationPct) / 100;
  const brandAwarenessSpend = (modelDerivedTotalSpend * alloc.brandAwarenessPct) / 100;
  const trafficSpend = (modelDerivedTotalSpend * alloc.trafficPct) / 100;
  const appInstallsSpend = (modelDerivedTotalSpend * alloc.appInstallsPct) / 100;
  const salesConversionSpend = (modelDerivedTotalSpend * alloc.salesConversionPct) / 100;

  // Total Advertising Spend = Sum of budget allocated across all campaign objectives
  const totalAdvertisingSpend =
    leadGenerationSpend +
    brandAwarenessSpend +
    trafficSpend +
    appInstallsSpend +
    salesConversionSpend;

  // Exact Derived Efficiency Formulas (strictly scoped to matching objective spend)
  const leadGenerationCpl =
    rawConfig.projectedLeads > 0 ? leadGenerationSpend / rawConfig.projectedLeads : 0;
  const salesCpa =
    rawConfig.projectedSales > 0 ? salesConversionSpend / rawConfig.projectedSales : 0;
  const appInstallCpi =
    rawConfig.projectedAppInstalls > 0 ? appInstallsSpend / rawConfig.projectedAppInstalls : 0;
  const trafficCpc =
    rawConfig.projectedTrafficClicks > 0 ? trafficSpend / rawConfig.projectedTrafficClicks : 0;

  // Awareness Impressions: separately calculated from configured Awareness CPM assumption
  const awarenessAssumedCpm = rawConfig.awarenessAssumedCpm;
  const awarenessProjectedImpressions =
    awarenessAssumedCpm > 0 ? (brandAwarenessSpend / awarenessAssumedCpm) * 1000 : 0;

  // Blended CPM across all objectives = (Total Advertising Spend / Total Projected Impressions) × 1000
  const blendedCpm =
    rawConfig.projectedImpressions > 0
      ? (totalAdvertisingSpend / rawConfig.projectedImpressions) * 1000
      : 0;
  const blendedCostPerImpression =
    rawConfig.projectedImpressions > 0
      ? totalAdvertisingSpend / rawConfig.projectedImpressions
      : 0;

  // Cumulative Reach & Implied Frequency Bounds
  const cumulativeReachMin = rawConfig.projectedCumulativeReachMin;
  const cumulativeReachMax = rawConfig.projectedCumulativeReachMax;
  const cumulativeReachMidpoint = (cumulativeReachMin + cumulativeReachMax) / 2;
  const impliedFrequencyMin =
    cumulativeReachMax > 0 ? rawConfig.projectedImpressions / cumulativeReachMax : 0;
  const impliedFrequencyMax =
    cumulativeReachMin > 0 ? rawConfig.projectedImpressions / cumulativeReachMin : 0;

  // Recomputed Allocation Percentages from Actual Objective Budgets / Total Spend
  const pctOfTotal = (spend: number) =>
    totalAdvertisingSpend > 0 ? Number(((spend / totalAdvertisingSpend) * 100).toFixed(2)) : 0;

  const objectives: ObjectiveAllocationSummary[] = [
    {
      key: 'leadGeneration',
      label: 'Lead Generation',
      shortLabel: 'Lead Gen',
      allocationPct: pctOfTotal(leadGenerationSpend),
      budget: leadGenerationSpend,
      projectedResultValue: rawConfig.projectedLeads,
      projectedResultUnit: 'Projected Leads',
      projectedResultFormatted: rawConfig.projectedLeads.toLocaleString('en-IN'),
      costMetricLabel: 'Projected Weighted CPL',
      costMetricValue: leadGenerationCpl,
      costMetricFormatted: `${formatCostMetric(leadGenerationCpl)} / lead`,
      color: '#A855F7',
      scopeNote: `${pctOfTotal(leadGenerationSpend)}% of projected budget dedicated to Meta lead forms & funnel leads.`,
    },
    {
      key: 'brandAwareness',
      label: 'Brand Awareness',
      shortLabel: 'Awareness',
      allocationPct: pctOfTotal(brandAwarenessSpend),
      budget: brandAwarenessSpend,
      projectedResultValue: awarenessProjectedImpressions,
      projectedResultUnit: 'Awareness Impressions',
      projectedResultFormatted: formatIndianCountCompact(awarenessProjectedImpressions),
      costMetricLabel: 'Configured Awareness CPM',
      costMetricValue: awarenessAssumedCpm,
      costMetricFormatted: `${formatCostMetric(awarenessAssumedCpm)} CPM`,
      color: '#7C3AED',
      scopeNote: `Awareness-only impressions derived strictly from ${formatCostMetric(awarenessAssumedCpm)} configured CPM (separate from overall blended impressions).`,
    },
    {
      key: 'traffic',
      label: 'Traffic Campaigns',
      shortLabel: 'Traffic',
      allocationPct: pctOfTotal(trafficSpend),
      budget: trafficSpend,
      projectedResultValue: rawConfig.projectedTrafficClicks,
      projectedResultUnit: 'Projected Clicks',
      projectedResultFormatted: rawConfig.projectedTrafficClicks.toLocaleString('en-IN'),
      costMetricLabel: 'Implied CPC',
      costMetricValue: trafficCpc,
      costMetricFormatted: `${formatCostMetric(trafficCpc)} / click`,
      color: '#38BDF8',
      scopeNote: 'High-intent website, landing page, and Instagram profile traffic campaigns.',
    },
    {
      key: 'salesConversion',
      label: 'Sales / Conversion',
      shortLabel: 'Sales / Conv.',
      allocationPct: pctOfTotal(salesConversionSpend),
      budget: salesConversionSpend,
      projectedResultValue: rawConfig.projectedSales,
      projectedResultUnit: 'Projected Purchases',
      projectedResultFormatted: rawConfig.projectedSales.toLocaleString('en-IN'),
      costMetricLabel: 'Implied Sales CPA',
      costMetricValue: salesCpa,
      costMetricFormatted: `${formatCostMetric(salesCpa)} / sale`,
      color: '#F472B6',
      scopeNote: 'Direct-response checkout, course purchase, and e-commerce conversion campaigns.',
    },
    {
      key: 'appInstalls',
      label: 'App Install Campaigns',
      shortLabel: 'App Installs',
      allocationPct: pctOfTotal(appInstallsSpend),
      budget: appInstallsSpend,
      projectedResultValue: rawConfig.projectedAppInstalls,
      projectedResultUnit: 'Projected Installs',
      projectedResultFormatted: rawConfig.projectedAppInstalls.toLocaleString('en-IN'),
      costMetricLabel: 'Implied CPI',
      costMetricValue: appInstallCpi,
      costMetricFormatted: `${formatCostMetric(appInstallCpi)} / install`,
      color: '#34D399',
      scopeNote: 'Mobile app acquisition and user install growth campaigns.',
    },
  ];

  // Explicitly labelled 4-Year Illustrative Forecast (sums 100% identically to KPI totals)
  const years = ['Year 1 (Yr 1)', 'Year 2 (Yr 2)', 'Year 3 (Yr 3)', 'Year 4 (Yr 4)'];
  const fourYearForecast: FourYearForecastPoint[] = years.map((yearLabel, idx) => {
    const weightPct = rawConfig.fourYearForecastWeights[idx] ?? 25;
    const ratio = weightPct / 100;
    return {
      yearLabel,
      weightPct,
      projectedSpend: Math.round(totalAdvertisingSpend * ratio),
      projectedLeads: Math.round(rawConfig.projectedLeads * ratio),
      projectedSales: Math.round(rawConfig.projectedSales * ratio),
      projectedAppInstalls: Math.round(rawConfig.projectedAppInstalls * ratio),
      projectedTrafficClicks: Math.round(rawConfig.projectedTrafficClicks * ratio),
      projectedImpressions: Math.round(rawConfig.projectedImpressions * ratio),
    };
  });

  const synchronizedConfig: PortfolioPerformanceConfig = {
    ...rawConfig,
    projectedTotalAdSpend: totalAdvertisingSpend,
    projectedCPL: Number(leadGenerationCpl.toFixed(2)),
  };

  return {
    config: synchronizedConfig,
    isValid,
    validationIssues,
    modelDerivedTotalSpend,
    totalAdvertisingSpend,
    allocationSumPct,
    leadGenerationSpend,
    brandAwarenessSpend,
    trafficSpend,
    appInstallsSpend,
    salesConversionSpend,
    leadGenerationCpl,
    salesCpa,
    appInstallCpi,
    trafficCpc,
    awarenessAssumedCpm,
    awarenessProjectedImpressions,
    blendedCpm,
    blendedCostPerImpression,
    cumulativeReachMin,
    cumulativeReachMax,
    cumulativeReachMidpoint,
    impliedFrequencyMin,
    impliedFrequencyMax,
    objectives,
    fourYearForecast,
    formatted: {
      clientsServed: `${rawConfig.clientsServed.toLocaleString('en-IN')}+`,
      campaignExperience: `${rawConfig.campaignExperience.toLocaleString('en-IN')}+`,
      experienceYears: `${rawConfig.experienceYears}+`,
      monthlySpendPerClient: `${formatIndianCurrency(rawConfig.monthlyAdSpendPerClient, 0)}+`,
      totalSpendShort: formatIndianCurrencyCompact(totalAdvertisingSpend),
      totalSpendFull: formatIndianCurrency(totalAdvertisingSpend, 0),
      leadGenSpendShort: formatIndianCurrencyCompact(leadGenerationSpend),
      awarenessSpendShort: formatIndianCurrencyCompact(brandAwarenessSpend),
      trafficSpendShort: formatIndianCurrencyCompact(trafficSpend),
      appInstallsSpendShort: formatIndianCurrencyCompact(appInstallsSpend),
      salesSpendShort: formatIndianCurrencyCompact(salesConversionSpend),
      projectedLeads: rawConfig.projectedLeads.toLocaleString('en-IN'),
      leadGenCpl: formatCostMetric(leadGenerationCpl),
      projectedSales: rawConfig.projectedSales.toLocaleString('en-IN'),
      salesCpa: formatCostMetric(salesCpa),
      projectedAppInstalls: rawConfig.projectedAppInstalls.toLocaleString('en-IN'),
      appInstallCpi: formatCostMetric(appInstallCpi),
      projectedTrafficClicks: rawConfig.projectedTrafficClicks.toLocaleString('en-IN'),
      trafficCpc: formatCostMetric(trafficCpc),
      awarenessImpressionsShort: formatIndianCountCompact(awarenessProjectedImpressions),
      awarenessCpm: formatCostMetric(awarenessAssumedCpm),
      totalImpressionsShort: formatIndianCountCompact(rawConfig.projectedImpressions),
      blendedCpm: formatCostMetric(blendedCpm),
      cumulativeReachRangeShort: formatIndianReachRange(cumulativeReachMin, cumulativeReachMax),
    },
  };
}
