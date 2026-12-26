import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Award,
  BarChart3,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Database,
  FileBarChart2,
  Filter,
  GitCompare,
  Info,
  Layers,
  MousePointerClick,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Target,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  FULL_META_ADS_CAMPAIGNS,
  PAGE3_APP_ACCOUNT_TOTALS,
  computeExecutiveKpis,
  computeMonthlyLaunchCohorts,
  computeObjectiveDistribution,
  formatCompactNumber,
  formatINR,
} from '../data/metaAdsData';
import { usePortfolio } from '../context/PortfolioContext';
import { DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG } from '../data/portfolioPerformanceConfig';
import { TiltCard3D } from './Interactive3DPrimitives';
import {
  MetaAdsProjectedFullDashboard,
  MetaAdsProjectedPreview,
} from './MetaAdsProjectedView';
import {
  AdminMetaCsvImportModal,
  CampaignReportModal,
  getObjectiveColor,
  getStoredDerivedCpm,
} from './MetaAdsSubPanels';
import {
  fetchCampaignComparison,
  fetchMetaAdsSummary,
  fetchPaginatedMetaAds,
  type AggregatedMetaMetrics,
  type MetaAdsFilterParams,
  type MetaAdsQuickPreset,
  type MetaAdsSummaryResponse,
  type PaginatedCampaignsResponse,
  type StoredMetaCampaignRecord,
} from '../services/metaAdsApi';

type TrendGranularity = 'monthly' | 'weekly';
type TrendMetric = 'spend_leads' | 'sales_conversions' | 'cpl' | 'reach_impressions';
type SpendChartTab = 'spend' | 'leads_sales_category' | 'top_leads' | 'reach_impressions';
type CompareMetricKey = 'amountSpent' | 'resultsCount' | 'costPerResult' | 'reach';
type SortField =
  | 'amountSpent'
  | 'resultsCount'
  | 'costPerResult'
  | 'reach'
  | 'impressions'
  | 'frequency'
  | 'launchDateIso';

const DEFAULT_COMPARE_IDS = ['imm-26', 'imm-14', 'imm-19', 'edu-01'];

function AnimatedNumber({
  value,
  formatter,
}: {
  value: number;
  formatter: (v: number) => string;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const from = prevRef.current;
    const to = value;
    const duration = 480;
    const start = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevRef.current = to;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span className="tabular-nums">{formatter(display)}</span>;
}

function formatLastUpdated(iso: string | null): string {
  if (!iso) return 'Verified Export Snapshot';
  const normalized = iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`;
  const dt = new Date(normalized);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function buildLocalFallbackSummary(): MetaAdsSummaryResponse {
  const k = computeExecutiveKpis(FULL_META_ADS_CAMPAIGNS);
  const leadRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'Lead Generation');
  const totalLeadSpend = leadRows.reduce((s, r) => s + r.amountSpent, 0);
  const leadCpls = leadRows.filter((r) => r.resultsCount > 0).map((r) => r.costPerResult);

  const convRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'Conversions');
  const totalWebsiteConversionSpend = convRows.reduce((s, r) => s + r.amountSpent, 0);
  const totalWebsiteConversions = convRows.reduce((s, r) => s + r.resultsCount, 0);
  const purchaseOnlyRows = convRows.filter((r) =>
    r.resultLabel.toLowerCase().includes('purchase')
  );
  const totalPurchases = purchaseOnlyRows.reduce((s, r) => s + r.resultsCount, 0);
  const purchaseOnlySpend = purchaseOnlyRows.reduce((s, r) => s + r.amountSpent, 0);

  const budgetRows = FULL_META_ADS_CAMPAIGNS.filter(
    (r) => r.dailyBudget !== null && r.dailyBudget > 0
  );
  const totalCampaignBudget =
    budgetRows.length > 0
      ? budgetRows.reduce((s, r) => s + (r.dailyBudget || 0), 0)
      : null;

  const imprRows = FULL_META_ADS_CAMPAIGNS.filter(
    (r) => r.impressions !== null && r.impressions > 0
  );
  const freqValidRows = imprRows.filter((r) => r.reach > 0 && (r.impressions || 0) >= r.reach);
  const freqExcludedCount = imprRows.length - freqValidRows.length;
  const freqImpr = freqValidRows.reduce((s, r) => s + (r.impressions || 0), 0);
  const freqReach = freqValidRows.reduce((s, r) => s + r.reach, 0);

  const appRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'App Installs');
  const appSpend = appRows.reduce((s, r) => s + r.amountSpent, 0);
  const msgRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'Messages');
  const msgSpend = msgRows.reduce((s, r) => s + r.amountSpent, 0);
  const trafficRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'Traffic');
  const trafficSpend = trafficRows.reduce((s, r) => s + r.amountSpent, 0);
  const videoRows = FULL_META_ADS_CAMPAIGNS.filter((r) => r.objective === 'Video Views');
  const videoSpend = videoRows.reduce((s, r) => s + r.amountSpent, 0);

  const metrics: AggregatedMetaMetrics = {
    totalCampaigns: k.campaignCount,
    baselineCount: k.campaignCount,
    importedCount: 0,

    totalSpend: k.totalSpend,
    totalCampaignBudget,
    budgetReportedCount: budgetRows.length,
    avgSpendPerCampaign: k.campaignCount > 0 ? k.totalSpend / k.campaignCount : null,
    avgDailyAdSpend: null,
    datedCampaignCount: FULL_META_ADS_CAMPAIGNS.filter((r) => r.launchMonthKey !== null).length,
    datedSpanDays: null,

    totalLeads: k.totalLeads,
    leadCampaignCount: leadRows.length,
    totalLeadSpend,
    avgLeadsPerCampaign: leadRows.length > 0 ? k.totalLeads / leadRows.length : null,
    avgCpl: k.weightedAvgCpl,
    minCpl: leadCpls.length > 0 ? Math.min(...leadCpls) : null,
    leadSpendSharePct: k.totalSpend > 0 ? (totalLeadSpend / k.totalSpend) * 100 : null,

    totalReach: k.totalReach,
    totalImpressions: k.totalImpressions,
    impressionsReportedCount: imprRows.length,
    weightedFrequency: freqReach > 0 ? freqImpr / freqReach : null,
    frequencyEligibleCount: freqValidRows.length,
    frequencyExcludedCount: freqExcludedCount,
    totalClicks: null,
    clicksReportedCount: 0,
    totalLandingPageViews: null,
    lpvReportedCount: 0,

    avgCpc: null,
    overallCtr: null,
    avgCpm: k.derivedAvgCpm,
    purchaseCpa: totalPurchases > 0 ? purchaseOnlySpend / totalPurchases : null,
    websiteConversionCpa:
      totalWebsiteConversions > 0 ? totalWebsiteConversionSpend / totalWebsiteConversions : null,
    conversionRate: null,

    totalPurchases,
    purchaseOnlySpend,
    totalWebsiteConversions,
    totalWebsiteConversionSpend,
    otherWebsiteOrders: Math.max(0, totalWebsiteConversions - totalPurchases),
    salesCampaignCount: convRows.length,
    totalAppInstalls: k.totalAppInstalls,
    avgCpi: k.totalAppInstalls > 0 ? appSpend / k.totalAppInstalls : null,
    totalMessages: k.totalMessages,
    avgCostPerMessage: k.totalMessages > 0 ? msgSpend / k.totalMessages : null,
    totalProfileVisits: k.totalProfileVisits,
    avgVisitCost: k.totalProfileVisits > 0 ? trafficSpend / k.totalProfileVisits : null,
    totalThruPlays: k.totalThruPlays,
    avgCostPerThruPlay: k.totalThruPlays > 0 ? videoSpend / k.totalThruPlays : null,

    minDateIso: '2024-06-11',
    maxDateIso: '2025-05-13',
  };

  const toStored = (r: (typeof FULL_META_ADS_CAMPAIGNS)[number]): StoredMetaCampaignRecord => ({
    ...r,
    clicks: null,
    landingPageViews: null,
    launchDateIso: null,
    launchWeekKey: null,
    reportingPeriod: `Meta Ads Export Page ${r.sourcePage} (${r.launchDateLabel})`,
    sourceType: 'verified_baseline',
  });

  const topLeads = [...FULL_META_ADS_CAMPAIGNS]
    .filter((r) => r.objective === 'Lead Generation')
    .sort((a, b) => b.resultsCount - a.resultsCount)
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      name: r.campaignName.length > 22 ? `${r.campaignName.slice(0, 21)}…` : r.campaignName,
      fullName: r.campaignName,
      category: r.businessCategory,
      objective: r.objective,
      value: r.resultsCount,
      unit: r.resultLabel,
      spend: r.amountSpent,
      reach: r.reach,
      impressions: r.impressions || 0,
    }));

  const topSpend = [...FULL_META_ADS_CAMPAIGNS]
    .sort((a, b) => b.amountSpent - a.amountSpent)
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      name: r.campaignName.length > 22 ? `${r.campaignName.slice(0, 21)}…` : r.campaignName,
      fullName: r.campaignName,
      category: r.businessCategory,
      objective: r.objective,
      value: Math.round(r.amountSpent),
      unit: 'Spend (INR)',
      spend: r.amountSpent,
      reach: r.reach,
      impressions: r.impressions || 0,
    }));

  const lowestCpl = [...FULL_META_ADS_CAMPAIGNS]
    .filter((r) => r.objective === 'Lead Generation' && r.resultsCount >= 10)
    .sort((a, b) => a.costPerResult - b.costPerResult)
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      name: r.campaignName.length > 22 ? `${r.campaignName.slice(0, 21)}…` : r.campaignName,
      fullName: r.campaignName,
      category: r.businessCategory,
      objective: r.objective,
      value: r.costPerResult,
      unit: r.costPerResultUnit,
      spend: r.amountSpent,
      reach: r.reach,
      impressions: r.impressions || 0,
    }));

  const monthPurchases = new Map<string, { purchases: number; conversions: number }>();
  for (const r of convRows) {
    if (!r.launchMonthKey) continue;
    const cur = monthPurchases.get(r.launchMonthKey) || { purchases: 0, conversions: 0 };
    cur.conversions += r.resultsCount;
    if (r.resultLabel.toLowerCase().includes('purchase')) {
      cur.purchases += r.resultsCount;
    }
    monthPurchases.set(r.launchMonthKey, cur);
  }

  const monthlyTrends = computeMonthlyLaunchCohorts(FULL_META_ADS_CAMPAIGNS).map((m) => {
    const convMonth = monthPurchases.get(m.monthKey) || { purchases: 0, conversions: 0 };
    return {
      periodKey: m.monthKey,
      periodLabel: m.monthLabel,
      spend: m.spend,
      leads: m.leads,
      purchases: convMonth.purchases,
      websiteConversions: convMonth.conversions,
      avgCpl: m.avgCpl,
      reachMillions: m.reachMillions,
      impressionsMillions: m.impressionsMillions,
      campaignsLaunched: m.campaignsLaunched,
    };
  });

  const objDist = computeObjectiveDistribution(FULL_META_ADS_CAMPAIGNS).map((o) => ({
    objective: o.objective,
    count: o.count,
    spend: o.spend,
    results: 0,
    color: o.color,
  }));

  const topLeadRow = [...FULL_META_ADS_CAMPAIGNS]
    .filter((r) => r.objective === 'Lead Generation')
    .sort((a, b) => b.resultsCount - a.resultsCount)[0];
  const minCplRow = [...FULL_META_ADS_CAMPAIGNS]
    .filter((r) => r.objective === 'Lead Generation')
    .sort((a, b) => a.costPerResult - b.costPerResult)[0];
  const maxReachRow = [...FULL_META_ADS_CAMPAIGNS].sort((a, b) => b.reach - a.reach)[0];
  const topPurchaseRow = [...purchaseOnlyRows].sort((a, b) => b.resultsCount - a.resultsCount)[0];

  const expCount = DEFAULT_PORTFOLIO_PERFORMANCE_CONFIG.campaignExperience;
  const expFormatted = `${expCount.toLocaleString('en-US')}+`;

  return {
    experience: {
      statedExperienceHeading: `${expFormatted} Campaign Experience`,
      statedExperienceLabel: `${expFormatted} Campaigns Run`,
      statedExperienceCount: expCount,
      storedCampaignRecords: k.campaignCount,
      auditedEligibleRecords: k.campaignCount,
      duplicateRecordsDetected: 0,
      reportingLastUpdatedIso: null,
      coverageNote: `${expFormatted} Campaigns Run represents Abhishek's stated cumulative professional Meta Ads track record across accounts and industries. Detailed historical audit metrics below are calculated strictly from the ${k.campaignCount} stored campaign records currently available in the database.`,
    },
    architecture: {
      scaleCapacity: `${expFormatted} Campaigns`,
      engine: 'Indexed SQLite Aggregation',
      indexedColumns: [],
      cacheHit: false,
      queryMs: 0,
      datasetNote: `${expFormatted} Campaign Experience · Stored Campaign Records: ${k.campaignCount} · Audited Performance Data: ${k.campaignCount} eligible records.`,
    },
    isFiltered: false,
    lifetime: metrics,
    filtered: metrics,
    charts: {
      topSpendCampaigns: topSpend,
      topLeadsCampaigns: topLeads,
      lowestCplCampaigns: lowestCpl,
      topReachImpressions: [],
      leadsAndSalesByCategory: [],
      spendVsResults: [],
      monthlyTrends,
      weeklyTrends: [],
      objectiveDistribution: objDist,
      insights: [
        {
          label: 'Most Leads Generated',
          metric: `${topLeadRow.resultsCount.toLocaleString('en-IN')} Leads`,
          detail: `${topLeadRow.campaignName} at ${formatINR(topLeadRow.costPerResult, 2)} CPL`,
          available: true,
          campaign: toStored(topLeadRow),
        },
        {
          label: 'Lowest Cost Per Lead',
          metric: `${formatINR(minCplRow.costPerResult, 2)} / lead`,
          detail: `${minCplRow.campaignName} (${minCplRow.resultsCount} verified leads)`,
          available: true,
          campaign: toStored(minCplRow),
        },
        {
          label: 'Highest Single-Campaign Reach',
          metric: formatCompactNumber(maxReachRow.reach),
          detail: `${maxReachRow.campaignName}`,
          available: true,
          campaign: toStored(maxReachRow),
        },
        {
          label: 'Lowest Cost Per Click',
          metric: 'Not in export',
          detail:
            'Requires Link Clicks column in CSV export — automatically computed once click data is imported.',
          available: false,
          campaign: null,
        },
        {
          label: 'Top Website Purchase Campaign',
          metric: `${topPurchaseRow.resultsCount} Purchases`,
          detail: `${topPurchaseRow.campaignName} at ${formatINR(topPurchaseRow.costPerResult, 2)} / purchase`,
          available: true,
          campaign: toStored(topPurchaseRow),
        },
      ],
    },
    availableFilters: {
      categories: [
        { name: 'Immigration & Visa', count: 31 },
        { name: 'Cafe & Hospitality', count: 14 },
        { name: 'Education & Course Sales', count: 12 },
        { name: 'Mobile App Promotion', count: 8 },
      ],
      objectives: objDist.map((o) => ({ name: o.objective, count: o.count })),
      statuses: [
        { name: 'Completed', count: 55 },
        { name: 'Active', count: 10 },
      ],
      minDateIso: '2024-06-11',
      maxDateIso: '2025-05-13',
    },
  };
}

export function MetaAdsAnalyticsDashboard({
  mode = 'full',
  onNavigateToFull,
  onSelectConsultation,
}: {
  mode?: 'preview' | 'full';
  onNavigateToFull?: () => void;
  onSelectConsultation?: (serviceTitle?: string) => void;
}) {
  const { metaAdsCases, isAdmin, performance } = usePortfolio();
  const [dashboardView, setDashboardView] = useState<'projected' | 'historical'>('projected');

  // Server-side filter state
  const [quickPreset, setQuickPreset] = useState<MetaAdsQuickPreset>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [objectiveFilter, setObjectiveFilter] = useState<string>('All Objectives');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // Visualization UI state
  const [spendChartTab, setSpendChartTab] = useState<SpendChartTab>('spend');
  const [trendGranularity, setTrendGranularity] = useState<TrendGranularity>('monthly');
  const [trendTab, setTrendTab] = useState<TrendMetric>('spend_leads');

  // Server-side pagination & sorting state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [sortField, setSortField] = useState<SortField>('amountSpent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Interactive side-by-side campaign comparison state (2–5 campaigns)
  const [compareIds, setCompareIds] = useState<string[]>(DEFAULT_COMPARE_IDS);
  const [compareMetric, setCompareMetric] = useState<CompareMetricKey>('amountSpent');
  const [compareItems, setCompareItems] = useState<StoredMetaCampaignRecord[]>([]);
  const [comparePickerQuery, setComparePickerQuery] = useState('');
  const [comparePickerResults, setComparePickerResults] = useState<StoredMetaCampaignRecord[]>([]);

  // Data state hydrated from indexed SQLite backend
  const [summary, setSummary] = useState<MetaAdsSummaryResponse>(() =>
    buildLocalFallbackSummary()
  );
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [pageData, setPageData] = useState<PaginatedCampaignsResponse | null>(null);
  const [pageLoading, setPageLoading] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);

  // Modals & expandable playbooks
  const [reportCampaign, setReportCampaign] = useState<StoredMetaCampaignRecord | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [expandedCaseId, setExpandedCaseId] = useState<string | null>(null);

  // Debounce live search for 100,000+ scale server-side queries
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 240);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Reset pagination to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [
    quickPreset,
    selectedCategory,
    objectiveFilter,
    statusFilter,
    dateFrom,
    dateTo,
    debouncedSearch,
    pageSize,
  ]);

  const activeFilters = useMemo<MetaAdsFilterParams>(
    () => ({
      category: selectedCategory,
      objective: objectiveFilter,
      preset: quickPreset,
      status: statusFilter,
      dateFrom,
      dateTo,
      search: debouncedSearch,
    }),
    [
      selectedCategory,
      objectiveFilter,
      quickPreset,
      statusFilter,
      dateFrom,
      dateTo,
      debouncedSearch,
    ]
  );

  // Fetch indexed SQLite analytics summary
  useEffect(() => {
    const controller = new AbortController();
    setSummaryLoading(true);
    fetchMetaAdsSummary(mode === 'preview' ? {} : activeFilters, controller.signal)
      .then((res) => {
        setSummary(res);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      })
      .finally(() => {
        if (!controller.signal.aborted) setSummaryLoading(false);
      });
    return () => controller.abort();
  }, [activeFilters, mode, refreshNonce]);

  // Fetch server-paginated campaign records (full mode only — never loads all 100K rows!)
  useEffect(() => {
    if (mode !== 'full') return;
    const controller = new AbortController();
    setPageLoading(true);
    fetchPaginatedMetaAds(
      activeFilters,
      { page, pageSize, sortBy: sortField, sortDir },
      controller.signal
    )
      .then((res) => {
        setPageData(res);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      })
      .finally(() => {
        if (!controller.signal.aborted) setPageLoading(false);
      });
    return () => controller.abort();
  }, [activeFilters, mode, page, pageSize, sortField, sortDir, refreshNonce]);

  // Fetch side-by-side comparison campaigns
  useEffect(() => {
    if (mode !== 'full' || compareIds.length === 0) {
      setCompareItems([]);
      return;
    }
    const controller = new AbortController();
    fetchCampaignComparison(compareIds, controller.signal)
      .then((items) => setCompareItems(items))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      });
    return () => controller.abort();
  }, [compareIds, mode, refreshNonce]);

  // Search campaigns to add to side-by-side comparison studio
  useEffect(() => {
    if (mode !== 'full' || !comparePickerQuery.trim()) {
      setComparePickerResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchPaginatedMetaAds(
        { search: comparePickerQuery.trim() },
        { page: 1, pageSize: 6, sortBy: 'amountSpent', sortDir: 'desc' },
        controller.signal
      )
        .then((res) => setComparePickerResults(res.items))
        .catch(() => {});
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [comparePickerQuery, mode]);

  const resetAllFilters = useCallback(() => {
    setQuickPreset('all');
    setSelectedCategory('All Categories');
    setObjectiveFilter('All Objectives');
    setStatusFilter('All Statuses');
    setDateFrom('');
    setDateTo('');
    setSearchInput('');
    setDebouncedSearch('');
  }, []);

  const handleQuickPreset = (preset: MetaAdsQuickPreset) => {
    setQuickPreset(preset);
    setObjectiveFilter('All Objectives');
  };

  const handleObjectiveSelect = (obj: string) => {
    setObjectiveFilter(obj);
    if (obj !== 'All Objectives') {
      setQuickPreset('all');
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const toggleCompareCampaign = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />;
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="w-3.5 h-3.5 text-[#D8B4FE]" />
    ) : (
      <ArrowUp className="w-3.5 h-3.5 text-[#D8B4FE]" />
    );
  };

  const activeMetrics = summary.filtered;
  const lifetimeMetrics = summary.lifetime;
  const activeTrendSeries =
    trendGranularity === 'weekly'
      ? summary.charts.weeklyTrends
      : summary.charts.monthlyTrends;

  // ============================================================================
  // COMPACT HOMEPAGE PREVIEW MODE (Synchronized with Centralized Config)
  // ============================================================================
  if (mode === 'preview') {
    return (
      <MetaAdsProjectedPreview
        performance={performance}
        storedRecordsCount={summary.experience.storedCampaignRecords}
        onNavigateToFull={onNavigateToFull}
      />
    );
  }

  // ============================================================================
  // FULL META ADS ANALYTICS DASHBOARD (/meta-ads)
  // View 1 (Default): Centralized 10-Module Projected Performance Model
  // View 2: Historical Stored Campaign Records Audit (SQLite)
  // ============================================================================
  const tableRows = pageData?.items || [];
  const totalFilteredRows = pageData?.total ?? activeMetrics.totalCampaigns;
  const totalPages = pageData?.totalPages ?? 1;
  const rangeStart = totalFilteredRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalFilteredRows, page * pageSize);

  const compareChartData = compareItems.map((c) => ({
    id: c.id,
    name: c.campaignName.length > 20 ? `${c.campaignName.slice(0, 19)}…` : c.campaignName,
    fullName: c.campaignName,
    value:
      compareMetric === 'amountSpent'
        ? Math.round(c.amountSpent)
        : compareMetric === 'resultsCount'
        ? c.resultsCount
        : compareMetric === 'costPerResult'
        ? c.costPerResult
        : Math.round(c.reach / 1000),
    objective: c.objective,
    color: getObjectiveColor(c.objective),
  }));

  return (
    <div className="relative z-10 pb-20">
      {/* =================================================================== */}
      {/* MODULE 1: EXECUTIVE HEADER + VIEW SWITCHER                          */}
      {/* =================================================================== */}
      <section className="pt-8 pb-10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-[#D8B4FE] mb-2">
                {performance.formatted.campaignExperience} Stated Campaign Experience · {performance.formatted.clientsServed} Clients Served · Synchronized Meta Ads Analytics
              </p>
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight mb-3 text-balance">
                <span className="text-white">Meta Ads </span>
                <span className="text-neon-gradient">Performance Dashboard</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Centralized 10-module performance projection model driven automatically by master planning assumptions, paired separately with the {summary.experience.storedCampaignRecords.toLocaleString('en-IN')} stored historical campaign records audit.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowImportModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-purple-400/45 hover:border-purple-300 bg-[#120D28] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-[#D8B4FE]" />
                  <span>Import Meta CSV</span>
                </button>
              )}
              {onSelectConsultation && (
                <button
                  type="button"
                  onClick={() => onSelectConsultation('Meta Ads Management')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full btn-neon-primary text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Scale Your Meta Ads</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Clean 2-Mode Switcher: Projected Performance Model vs. Historical Stored Records */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7 pb-5 border-b border-purple-500/20">
            <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl bg-[#0B081D] border border-purple-500/30 gap-1">
              <button
                type="button"
                onClick={() => setDashboardView('projected')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  dashboardView === 'projected'
                    ? 'bg-[#7C3AED] text-white shadow-[0_0_20px_rgba(124,58,237,0.45)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileBarChart2 className="w-4 h-4" />
                <span>Projected Performance Model ({performance.formatted.totalSpendShort})</span>
              </button>
              <button
                type="button"
                onClick={() => setDashboardView('historical')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  dashboardView === 'historical'
                    ? 'bg-[#7C3AED] text-white shadow-[0_0_20px_rgba(124,58,237,0.45)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>
                  Historical Stored Records ({summary.experience.storedCampaignRecords.toLocaleString('en-IN')})
                </span>
              </button>
            </div>
            <p className="text-xs text-slate-400">
              {dashboardView === 'projected'
                ? 'Showing centralized illustrative planning projection model'
                : 'Showing audited individual campaign rows stored in SQLite'}
            </p>
          </div>
        </div>
      </section>

      {dashboardView === 'projected' ? (
        <section className="pb-12">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <MetaAdsProjectedFullDashboard
              performance={performance}
              storedRecordsCount={summary.experience.storedCampaignRecords}
              onSwitchToHistorical={() => setDashboardView('historical')}
              onSelectConsultation={onSelectConsultation}
            />
          </div>
        </section>
      ) : (
        <>
          <section className="pb-10">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          {/* ================================================================= */}
          {/* HISTORICAL AUDIT VIEW: STATED EXPERIENCE + STORED RECORDS         */}
          {/* ================================================================= */}
          <div className="glass-surface rounded-2xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-br from-purple-600/12 via-[#110C28] to-[#080616] mb-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6 mb-6 border-b border-white/10">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold text-[#D8B4FE] mb-2">
                  {performance.formatted.campaignExperience} Stated Campaign Experience · Historical Audit
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight leading-snug text-balance">
                  {performance.formatted.campaignExperience} Campaigns.{' '}
                  <span className="text-neon-gradient">
                    Historical Stored Campaign Records.
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                  {summary.experience.coverageNote}
                </p>
              </div>

              {/* Clean 3-Way Data Separation & Coverage Summary */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl bg-[#090617] border border-purple-400/35">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-medium text-[#D8B4FE]">
                      Total Campaign Experience
                    </span>
                    <Award className="w-3.5 h-3.5 text-[#D8B4FE] shrink-0" />
                  </div>
                  <p className="text-2xl font-display font-bold text-neon-gradient tabular-nums">
                    {performance.formatted.campaignExperience}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    Campaigns Run (Stated cumulative track record)
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#090617] border border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-medium text-slate-300">
                      Stored Campaign Records
                    </span>
                    <Database className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
                  </div>
                  <p className="text-2xl font-display font-bold text-white tabular-nums">
                    {summary.experience.storedCampaignRecords.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    {lifetimeMetrics.baselineCount} verified exports
                    {lifetimeMetrics.importedCount > 0
                      ? ` + ${lifetimeMetrics.importedCount.toLocaleString('en-IN')} CSV imports`
                      : ' stored in database'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#090617] border border-purple-500/25">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-medium text-slate-300">
                      Verified Data Coverage
                    </span>
                    <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-2xl font-display font-bold text-white tabular-nums">
                    {summary.experience.auditedEligibleRecords.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                    {summary.isFiltered
                      ? 'Records matching active filter'
                      : 'Records included in detailed audit'}
                  </p>
                </div>
              </div>
            </div>

            {/* 6 Structured Performance Marketing Experience Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
              {[
                {
                  title: 'Campaign Experience',
                  body: `${performance.formatted.campaignExperience} campaigns planned, launched, and managed across Meta Ads Manager for high-volume lead, traffic, app, and conversion accounts.`,
                },
                {
                  title: 'Industries Served',
                  body: 'Hands-on growth delivery across Immigration & Visa, Education & Coaching, Mobile Apps, Cafes & Hospitality, Vastu, Astrology, Wellness, and local brands.',
                },
                {
                  title: 'Advertising Strategy Experience',
                  body: 'Full-funnel campaign structuring across Awareness, Traffic, Lead Generation, App Installs, Messaging, Video Views, and Website Conversions.',
                },
                {
                  title: 'Lead Generation Experience',
                  body: 'Meta Instant Forms and landing page acquisition systems engineered for high enquiry volume and controlled Cost Per Lead.',
                },
                {
                  title: 'Performance Optimization',
                  body: 'Systematic audience segmentation, creative iteration, frequency monitoring, budget pacing, and attribution-aware scaling.',
                },
                {
                  title: 'Available Verified Results',
                  body: `Every financial total, CPL, CPM, reach, and chart in this historical tab is computed strictly from the ${summary.experience.storedCampaignRecords.toLocaleString('en-IN')} currently stored campaign records — never extrapolated across the ${performance.formatted.campaignExperience} experience counter.`,
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/10"
                >
                  <h3 className="text-xs font-display font-semibold text-white mb-1">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-4 border-t border-white/10 text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Reporting Data Last Updated:{' '}
                  <strong className="text-slate-200">
                    {formatLastUpdated(summary.experience.reportingLastUpdatedIso)}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>
                  Dated Audit Span:{' '}
                  <strong className="text-slate-200 font-mono tabular-nums">
                    {summary.availableFilters.minDateIso || '—'} to{' '}
                    {summary.availableFilters.maxDateIso || '—'}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>
                  Duplicate Records Identified:{' '}
                  <strong className="text-emerald-400 tabular-nums">
                    {summary.experience.duplicateRecordsDetected}
                  </strong>
                </span>
              </div>
              {summaryLoading && (
                <span className="text-[#D8B4FE] text-xs">Updating metrics...</span>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* SERVER-SIDE FILTER COMMAND DECK                                   */}
          {/* ================================================================= */}
          <div className="glass-surface rounded-2xl p-4 sm:p-5 mb-7 space-y-4">
            {/* Row 1: Quick Objective Presets + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Quick campaign objective presets"
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { id: 'all', label: 'All Campaigns' },
                    { id: 'leads', label: 'Lead Generation' },
                    { id: 'traffic', label: 'Traffic' },
                    { id: 'sales', label: 'Sales / Conversions' },
                  ] as const
                ).map((preset) => {
                  const active =
                    quickPreset === preset.id && objectiveFilter === 'All Objectives';
                  return (
                    <button
                      key={preset.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => handleQuickPreset(preset.id)}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'btn-neon-primary text-white'
                          : 'bg-[#0C091E] border border-purple-500/25 text-slate-300 hover:border-purple-400/50 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {summary.isFiltered && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-purple-400/40 hover:border-purple-300 text-xs font-medium text-[#D8B4FE] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters (Show Lifetime)</span>
                </button>
              )}
            </div>

            {/* Row 2: Business Category, Objective, Status, Date Range, Search */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              {/* Business Category */}
              <div className="lg:col-span-3">
                <label
                  htmlFor="filter-category"
                  className="block text-[11px] text-slate-400 mb-1"
                >
                  Business Category
                </label>
                <select
                  id="filter-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white cursor-pointer"
                >
                  <option value="All Categories" className="bg-[#0B081D]">
                    All Categories ({lifetimeMetrics.totalCampaigns.toLocaleString('en-IN')})
                  </option>
                  {summary.availableFilters.categories.map((c) => (
                    <option key={c.name} value={c.name} className="bg-[#0B081D]">
                      {c.name} ({c.count.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Campaign Objective */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-objective"
                  className="block text-[11px] text-slate-400 mb-1"
                >
                  Campaign Objective
                </label>
                <select
                  id="filter-objective"
                  value={objectiveFilter}
                  onChange={(e) => handleObjectiveSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white cursor-pointer"
                >
                  <option value="All Objectives" className="bg-[#0B081D]">
                    All Objectives
                  </option>
                  {summary.availableFilters.objectives.map((o) => (
                    <option key={o.name} value={o.name} className="bg-[#0B081D]">
                      {o.name} ({o.count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Campaign Status */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-status"
                  className="block text-[11px] text-slate-400 mb-1"
                >
                  Campaign Status
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white cursor-pointer"
                >
                  <option value="All Statuses" className="bg-[#0B081D]">
                    All Statuses
                  </option>
                  <option value="Active" className="bg-[#0B081D]">
                    Active
                  </option>
                  <option value="Completed" className="bg-[#0B081D]">
                    Completed
                  </option>
                </select>
              </div>

              {/* Date Range From / To */}
              <div className="lg:col-span-3 grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="filter-date-from"
                    className="block text-[11px] text-slate-400 mb-1"
                  >
                    Launch From
                  </label>
                  <input
                    id="filter-date-from"
                    type="date"
                    value={dateFrom}
                    min={summary.availableFilters.minDateIso || undefined}
                    max={dateTo || summary.availableFilters.maxDateIso || undefined}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="filter-date-to"
                    className="block text-[11px] text-slate-400 mb-1"
                  >
                    Launch To
                  </label>
                  <input
                    id="filter-date-to"
                    type="date"
                    value={dateTo}
                    min={dateFrom || summary.availableFilters.minDateIso || undefined}
                    max={summary.availableFilters.maxDateIso || undefined}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white"
                  />
                </div>
              </div>

              {/* Search */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-search"
                  className="block text-[11px] text-slate-400 mb-1"
                >
                  Search Campaigns
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="filter-search"
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="UK, Australia, sale..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white placeholder:text-slate-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* 5-DOMAIN AUTOMATIC PERFORMANCE CALCULATIONS (EXACT FORMULAS)       */}
          {/* Strictly separates dissimilar result types — zero misleading sums */}
          {/* ================================================================= */}
          <div className="space-y-6">
            {/* DOMAIN 1 & 2: ADVERTISING INVESTMENT + LEAD GENERATION */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* 1. Advertising Investment */}
              <div className="glass-surface rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#C084FC]" />
                      <span>Advertising Investment</span>
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {summary.isFiltered
                        ? `Calculated across ${activeMetrics.totalCampaigns.toLocaleString('en-IN')} filtered eligible records`
                        : `Calculated across all ${activeMetrics.totalCampaigns.toLocaleString('en-IN')} eligible verified records`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      label: 'Total Meta Ads Spend',
                      value: formatINR(activeMetrics.totalSpend, 2),
                      formula: 'Sum of eligible campaign spend',
                      lifetime: summary.isFiltered
                        ? `Lifetime: ${formatINR(lifetimeMetrics.totalSpend, 0)}`
                        : null,
                      highlight: true,
                    },
                    {
                      label: 'Total Campaign Daily Budget',
                      value:
                        activeMetrics.totalCampaignBudget !== null
                          ? `${formatINR(activeMetrics.totalCampaignBudget, 0)} / day`
                          : 'Ad Set Budgets',
                      formula:
                        activeMetrics.budgetReportedCount > 0
                          ? `Sum across ${activeMetrics.budgetReportedCount} daily-budget campaigns`
                          : 'No fixed daily budget column in filter',
                      lifetime: null,
                      highlight: false,
                    },
                    {
                      label: 'Avg Spend Per Campaign',
                      value:
                        activeMetrics.avgSpendPerCampaign !== null
                          ? formatINR(activeMetrics.avgSpendPerCampaign, 2)
                          : 'N/A',
                      formula: `Total Spend / ${activeMetrics.totalCampaigns} eligible campaigns`,
                      lifetime:
                        summary.isFiltered && lifetimeMetrics.avgSpendPerCampaign !== null
                          ? `Lifetime: ${formatINR(lifetimeMetrics.avgSpendPerCampaign, 0)}`
                          : null,
                      highlight: false,
                    },
                    {
                      label: 'Average Daily Ad Spend',
                      value:
                        activeMetrics.avgDailyAdSpend !== null
                          ? `${formatINR(activeMetrics.avgDailyAdSpend, 2)} / day`
                          : 'Requires dates',
                      formula:
                        activeMetrics.datedSpanDays !== null
                          ? `Dated spend across ${activeMetrics.datedSpanDays}-day verified span (${activeMetrics.datedCampaignCount} dated)`
                          : 'Requires dated campaign records',
                      lifetime: null,
                      highlight: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-4 rounded-xl bg-[#090617] border border-purple-500/20"
                    >
                      <p className="text-[11px] font-medium text-slate-400">{item.label}</p>
                      <p
                        className={`text-xl font-display font-bold tabular-nums mt-1 ${
                          item.highlight ? 'text-neon-gradient' : 'text-white'
                        }`}
                      >
                        {item.value}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                        {item.formula}
                      </p>
                      {item.lifetime && (
                        <p className="text-[10px] font-mono text-[#D8B4FE] mt-1">
                          {item.lifetime}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Lead Generation */}
              <div className="glass-surface rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#C084FC]" />
                      <span>Lead Generation Performance</span>
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Deduplicated Lead Generation campaigns only ({activeMetrics.leadCampaignCount} eligible)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      label: 'Total Meta Leads Generated',
                      value: activeMetrics.totalLeads.toLocaleString('en-IN'),
                      formula: 'Sum of eligible Lead Generation results',
                      lifetime: summary.isFiltered
                        ? `Lifetime: ${lifetimeMetrics.totalLeads.toLocaleString('en-IN')} leads`
                        : null,
                      highlight: true,
                    },
                    {
                      label: 'Weighted Average CPL',
                      value:
                        activeMetrics.avgCpl !== null
                          ? formatINR(activeMetrics.avgCpl, 2)
                          : 'N/A',
                      formula: 'Total Lead-Gen Spend / Total Leads',
                      lifetime:
                        activeMetrics.minCpl !== null
                          ? `Lowest verified CPL: ${formatINR(activeMetrics.minCpl, 2)}`
                          : null,
                      highlight: true,
                    },
                    {
                      label: 'Avg Leads Per Campaign',
                      value:
                        activeMetrics.avgLeadsPerCampaign !== null
                          ? activeMetrics.avgLeadsPerCampaign.toFixed(1)
                          : 'N/A',
                      formula: `Total Leads / ${activeMetrics.leadCampaignCount} lead campaigns`,
                      lifetime:
                        summary.isFiltered && lifetimeMetrics.avgLeadsPerCampaign !== null
                          ? `Lifetime: ${lifetimeMetrics.avgLeadsPerCampaign.toFixed(1)} / camp.`
                          : null,
                      highlight: false,
                    },
                    {
                      label: 'Lead Generation Ad Spend',
                      value: formatINR(activeMetrics.totalLeadSpend, 0),
                      formula:
                        activeMetrics.leadSpendSharePct !== null
                          ? `${activeMetrics.leadSpendSharePct.toFixed(1)}% of total eligible Meta spend`
                          : 'Dedicated lead-gen allocation',
                      lifetime: null,
                      highlight: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-4 rounded-xl bg-[#090617] border border-purple-500/20"
                    >
                      <p className="text-[11px] font-medium text-slate-400">{item.label}</p>
                      <p
                        className={`text-xl font-display font-bold tabular-nums mt-1 ${
                          item.highlight ? 'text-neon-gradient' : 'text-white'
                        }`}
                      >
                        {item.value}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                        {item.formula}
                      </p>
                      {item.lifetime && (
                        <p className="text-[10px] font-mono text-[#D8B4FE] mt-1">
                          {item.lifetime}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* DOMAIN 3: AUDIENCE PERFORMANCE */}
            <div className="glass-surface rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#C084FC]" />
                    <span>Audience Reach, Impressions &amp; Traffic Coverage</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Cross-campaign reach is reported strictly as Cumulative Campaign Reach (audience overlap may exist). Frequency uses only valid matching Reach &amp; Impressions records where Impressions ≥ Reach.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {[
                  {
                    label: 'Cumulative Campaign Reach',
                    value: formatCompactNumber(activeMetrics.totalReach),
                    detail: 'Audience overlap may exist.',
                    subDetail: `${activeMetrics.totalReach.toLocaleString('en-IN')} summed across ${activeMetrics.totalCampaigns} rows`,
                    available: true,
                  },
                  {
                    label: 'Total Impressions',
                    value: formatCompactNumber(activeMetrics.totalImpressions),
                    detail: `Reported on ${activeMetrics.impressionsReportedCount} of ${activeMetrics.totalCampaigns} records`,
                    subDetail:
                      activeMetrics.totalCampaigns - activeMetrics.impressionsReportedCount > 0
                        ? `${activeMetrics.totalCampaigns - activeMetrics.impressionsReportedCount} exports omit impressions`
                        : 'Compatible reporting exports',
                    available: activeMetrics.impressionsReportedCount > 0,
                  },
                  {
                    label: 'Valid Reach-Adj. Frequency',
                    value:
                      activeMetrics.weightedFrequency !== null
                        ? `${activeMetrics.weightedFrequency.toFixed(2)}x`
                        : 'N/A',
                    detail: `Impr. / Reach across ${activeMetrics.frequencyEligibleCount} valid matching rows`,
                    subDetail:
                      activeMetrics.frequencyExcludedCount > 0
                        ? `${activeMetrics.frequencyExcludedCount} row excluded (impr. < reach)`
                        : 'Strict reach ≤ impressions match',
                    available: activeMetrics.weightedFrequency !== null,
                  },
                  {
                    label: 'Total Link Clicks',
                    value:
                      activeMetrics.totalClicks !== null
                        ? activeMetrics.totalClicks.toLocaleString('en-IN')
                        : 'Not in export',
                    detail:
                      activeMetrics.totalClicks !== null
                        ? `From ${activeMetrics.clicksReportedCount} click-logged rows`
                        : 'Requires Link Clicks column in CSV',
                    subDetail: 'Never estimated or fabricated',
                    available: activeMetrics.totalClicks !== null,
                  },
                  {
                    label: 'Landing Page Views',
                    value:
                      activeMetrics.totalLandingPageViews !== null
                        ? activeMetrics.totalLandingPageViews.toLocaleString('en-IN')
                        : 'Not in export',
                    detail:
                      activeMetrics.totalLandingPageViews !== null
                        ? `From ${activeMetrics.lpvReportedCount} LPV-logged rows`
                        : 'Requires LPV column in CSV',
                    subDetail: 'Never estimated or fabricated',
                    available: activeMetrics.totalLandingPageViews !== null,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-xl bg-[#090617] border border-white/10"
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <span className="text-[11px] font-medium text-slate-400 truncate" title={item.label}>
                        {item.label}
                      </span>
                      {!item.available && (
                        <MousePointerClick className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                    </div>
                    <p
                      className={`font-display font-bold tabular-nums ${
                        item.available
                          ? 'text-xl text-white'
                          : 'text-xs font-mono text-slate-400 py-1.5'
                      }`}
                    >
                      {item.value}
                    </p>
                    <p className="text-[10px] text-slate-300 mt-1 leading-snug" title={item.detail}>
                      {item.detail}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate" title={item.subDetail}>
                      {item.subDetail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* DOMAIN 4: ADVERTISING EFFICIENCY (EXACT FORMULAS) */}
            <div className="glass-surface rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#C084FC]" />
                    <span>Advertising Efficiency (Exact Weighted Formulas)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Every ratio matches its exact numerator spend to its exact eligible denominator — Purchase CPA and Website Conversion CPA are kept strictly separate
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
                {[
                  {
                    label: 'Weighted Avg CPL',
                    value:
                      activeMetrics.avgCpl !== null ? formatINR(activeMetrics.avgCpl, 2) : 'N/A',
                    formula: 'Lead Spend / Leads',
                    available: activeMetrics.avgCpl !== null,
                  },
                  {
                    label: 'Weighted Avg CPC',
                    value:
                      activeMetrics.avgCpc !== null
                        ? formatINR(activeMetrics.avgCpc, 2)
                        : 'Not in export',
                    formula: 'Click Spend / Clicks',
                    available: activeMetrics.avgCpc !== null,
                  },
                  {
                    label: 'Overall CTR',
                    value:
                      activeMetrics.overallCtr !== null
                        ? `${activeMetrics.overallCtr.toFixed(2)}%`
                        : 'Not in export',
                    formula: 'Clicks / Impr. × 100',
                    available: activeMetrics.overallCtr !== null,
                  },
                  {
                    label: 'Weighted Avg CPM',
                    value:
                      activeMetrics.avgCpm !== null ? formatINR(activeMetrics.avgCpm, 2) : 'N/A',
                    formula: 'Impr. Spend / Impr. × 1K',
                    available: activeMetrics.avgCpm !== null,
                  },
                  {
                    label: 'Purchase CPA',
                    value:
                      activeMetrics.purchaseCpa !== null
                        ? formatINR(activeMetrics.purchaseCpa, 2)
                        : 'N/A',
                    formula: `Purchase Spend / ${activeMetrics.totalPurchases} Purchases`,
                    available: activeMetrics.purchaseCpa !== null,
                  },
                  {
                    label: 'Website Conv. CPA',
                    value:
                      activeMetrics.websiteConversionCpa !== null
                        ? formatINR(activeMetrics.websiteConversionCpa, 2)
                        : 'N/A',
                    formula: `Conv. Spend / ${activeMetrics.totalWebsiteConversions} Conv.`,
                    available: activeMetrics.websiteConversionCpa !== null,
                  },
                  {
                    label: 'Conversion Rate',
                    value:
                      activeMetrics.conversionRate !== null
                        ? `${activeMetrics.conversionRate.toFixed(2)}%`
                        : 'Not in export',
                    formula: 'Conv. / Conv. Clicks',
                    available: activeMetrics.conversionRate !== null,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-xl bg-[#090617] border border-white/10"
                  >
                    <p className="text-[11px] font-medium text-slate-400 truncate" title={item.label}>
                      {item.label}
                    </p>
                    <p
                      className={`font-mono font-bold tabular-nums mt-1 ${
                        item.available
                          ? 'text-base sm:text-lg text-white'
                          : 'text-xs text-slate-400 py-1'
                      }`}
                    >
                      {item.value}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1 truncate" title={item.formula}>
                      {item.formula}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* DOMAIN 5: SALES & OTHER VERIFIED OUTCOMES (STRICTLY SEPARATED) */}
            <div className="glass-surface rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#C084FC]" />
                    <span>Sales &amp; Verified Campaign Outcomes (Separated by Objective)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Distinct Meta objectives are reported independently — never merged into a single misleading combined total
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-4">
                {[
                  {
                    label: 'Website Purchases',
                    value: activeMetrics.totalPurchases.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.purchaseCpa !== null
                        ? `CPA: ${formatINR(activeMetrics.purchaseCpa, 2)} (${formatINR(activeMetrics.purchaseOnlySpend, 0)} spend)`
                        : 'Pixel-verified Website Purchases',
                    accent: '#F472B6',
                  },
                  {
                    label: 'Total Website Conversions',
                    value: activeMetrics.totalWebsiteConversions.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.otherWebsiteOrders > 0
                        ? `${activeMetrics.totalPurchases} purchases + ${activeMetrics.otherWebsiteOrders} book orders`
                        : `${activeMetrics.salesCampaignCount} conversion campaigns`,
                    accent: '#F472B6',
                  },
                  {
                    label: 'Total App Installs',
                    value: activeMetrics.totalAppInstalls.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.avgCpi !== null
                        ? `Weighted CPI: ${formatINR(activeMetrics.avgCpi, 2)}`
                        : 'Mobile App Install ads',
                    accent: '#34D399',
                  },
                  {
                    label: 'Total Messages',
                    value: activeMetrics.totalMessages.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.avgCostPerMessage !== null
                        ? `Avg ${formatINR(activeMetrics.avgCostPerMessage, 2)} / chat`
                        : 'Messaging conversations',
                    accent: '#FBBF24',
                  },
                  {
                    label: 'IG Profile Visits',
                    value: activeMetrics.totalProfileVisits.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.avgVisitCost !== null
                        ? `Avg ${formatINR(activeMetrics.avgVisitCost, 2)} / visit`
                        : 'Traffic objective visits',
                    accent: '#38BDF8',
                  },
                  {
                    label: 'Video ThruPlays',
                    value: activeMetrics.totalThruPlays.toLocaleString('en-IN'),
                    sub:
                      activeMetrics.avgCostPerThruPlay !== null
                        ? `Avg ${formatINR(activeMetrics.avgCostPerThruPlay, 2)} / view`
                        : 'Completed video views',
                    accent: '#818CF8',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-xl bg-[#090617] border border-white/10"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span className="text-[11px] font-medium text-slate-400 truncate">
                        {item.label}
                      </span>
                    </div>
                    <p className="text-xl font-display font-bold text-white tabular-nums mt-0.5">
                      {item.value}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 truncate" title={item.sub}>
                      {item.sub}
                    </p>
                  </div>
                ))}
              </div>

              {(selectedCategory === 'All Categories' ||
                selectedCategory === 'Mobile App Promotion') && (
                <p className="text-[11px] text-[#D8B4FE] flex items-center gap-1.5 pt-3 border-t border-white/10">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    App account header totals across all {PAGE3_APP_ACCOUNT_TOTALS.adSetCount} ad
                    sets:{' '}
                    <strong className="text-white tabular-nums">
                      {formatINR(PAGE3_APP_ACCOUNT_TOTALS.totalSpend, 2)}
                    </strong>{' '}
                    spend ·{' '}
                    <strong className="text-white tabular-nums">
                      {formatCompactNumber(PAGE3_APP_ACCOUNT_TOTALS.totalReach)}
                    </strong>{' '}
                    reach ·{' '}
                    <strong className="text-white tabular-nums">
                      {formatCompactNumber(PAGE3_APP_ACCOUNT_TOTALS.totalImpressions)}
                    </strong>{' '}
                    impressions
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MODULE 2: SPENDING, LEADS/SALES & MONTHLY/WEEKLY TRENDS             */}
      {/* =================================================================== */}
      <section className="section-glow-divider py-12 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 1 & 2: Campaign-Wise Spending / Leads & Sales Comparison / Reach & Impressions */}
            <div className="lg:col-span-6 glass-surface rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-display font-bold text-white">
                    {spendChartTab === 'spend'
                      ? 'Campaign-Wise Advertising Spend'
                      : spendChartTab === 'leads_sales_category'
                      ? 'Leads & Sales by Business Category'
                      : spendChartTab === 'top_leads'
                      ? 'Top Lead Generation Campaigns'
                      : 'Reach vs. Impressions Leaders'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Server-side SQL top aggregations across matching verified campaigns
                  </p>
                </div>
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#090617] border border-purple-500/25">
                  {(
                    [
                      { id: 'spend', label: 'Spend' },
                      { id: 'leads_sales_category', label: 'Leads & Sales' },
                      { id: 'top_leads', label: 'Top Leads' },
                      { id: 'reach_impressions', label: 'Reach/Impr.' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSpendChartTab(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        spendChartTab === t.id
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[340px] w-full">
                {spendChartTab === 'leads_sales_category' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={summary.charts.leadsAndSalesByCategory}
                      margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                      <XAxis
                        dataKey="category"
                        stroke="#CBD5E1"
                        fontSize={11}
                        tickLine={false}
                        tickFormatter={(v: string) =>
                          v.length > 16 ? `${v.slice(0, 15)}…` : v
                        }
                      />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0C091F',
                          border: '1px solid rgba(168,85,247,0.35)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="leads" name="Meta Leads" fill="#A855F7" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="sales"
                        name="Sales / Purchases"
                        fill="#F472B6"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="appInstalls"
                        name="App Installs"
                        fill="#34D399"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="messages"
                        name="Messaging Chats"
                        fill="#FBBF24"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : spendChartTab === 'reach_impressions' ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={summary.charts.topReachImpressions}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(168,85,247,0.12)"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        stroke="#94A3B8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v}K`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={142}
                        stroke="#CBD5E1"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0C091F',
                          border: '1px solid rgba(168,85,247,0.35)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                        labelFormatter={(_l, payload) =>
                          payload?.[0]?.payload?.fullName || ''
                        }
                        formatter={(val: unknown, name: unknown) => [
                          `${Number(val).toLocaleString('en-IN')}K`,
                          String(name),
                        ]}
                      />
                      <Bar dataKey="reach" name="Reach" fill="#A855F7" radius={[0, 4, 4, 0]} maxBarSize={13} />
                      <Bar
                        dataKey="impressions"
                        name="Impressions"
                        fill="#38BDF8"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={13}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={
                        spendChartTab === 'spend'
                          ? summary.charts.topSpendCampaigns
                          : summary.charts.topLeadsCampaigns
                      }
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(168,85,247,0.12)"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        stroke="#94A3B8"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          spendChartTab === 'spend' ? `₹${Math.round(v / 1000)}k` : `${v}`
                        }
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={142}
                        stroke="#CBD5E1"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0C091F',
                          border: '1px solid rgba(168,85,247,0.35)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                        labelFormatter={(_l, payload) =>
                          payload?.[0]?.payload?.fullName || ''
                        }
                        formatter={(val: unknown) => {
                          const n = Number(val);
                          return spendChartTab === 'spend'
                            ? [formatINR(n, 0), 'Advertising Spend']
                            : [n.toLocaleString('en-IN'), 'Verified Results'];
                        }}
                      />
                      <Bar
                        dataKey="value"
                        radius={[0, 6, 6, 0]}
                        maxBarSize={22}
                        fill={spendChartTab === 'spend' ? '#38BDF8' : '#A855F7'}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 3: Monthly & Weekly Performance Trends */}
            <div className="lg:col-span-6 glass-surface rounded-2xl p-6">
              <div className="flex flex-col gap-3 mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-display font-bold text-white">
                      {trendGranularity === 'weekly'
                        ? 'Weekly Performance Trends'
                        : 'Monthly Performance Trends'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      SQL time-bucketed cohorts from verified campaign launch dates
                    </p>
                  </div>

                  {/* Monthly vs Weekly Toggle */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-[#090617] border border-purple-500/25">
                    {(
                      [
                        { id: 'monthly', label: 'Monthly' },
                        { id: 'weekly', label: 'Weekly' },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setTrendGranularity(g.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          trendGranularity === g.id
                            ? 'bg-purple-500/30 text-white border border-purple-400/40'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#090617] border border-purple-500/25 self-start">
                  {(
                    [
                      { id: 'spend_leads', label: 'Spend & Leads' },
                      { id: 'sales_conversions', label: 'Sales & Conv.' },
                      { id: 'cpl', label: 'Avg CPL Trend' },
                      { id: 'reach_impressions', label: 'Cumul. Reach & Impr.' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTrendTab(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        trendTab === t.id
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeTrendSeries.length === 0 ? (
                <div className="h-[310px] flex flex-col items-center justify-center text-center p-6 text-slate-400 text-sm">
                  <Calendar className="w-7 h-7 text-[#C084FC] mb-2" />
                  <p>
                    No campaigns with explicit launch dates match the current filter set. Reset filters to view full Monthly &amp; Weekly trends.
                  </p>
                </div>
              ) : (
                <div className="h-[310px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {trendTab === 'spend_leads' ? (
                      <ComposedChart
                        data={activeTrendSeries}
                        margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="spendAreaGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                        <XAxis
                          dataKey="periodLabel"
                          stroke="#94A3B8"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis
                          yAxisId="left"
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          stroke="#38BDF8"
                          fontSize={11}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0C091F',
                            border: '1px solid rgba(168,85,247,0.35)',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                          formatter={(val: unknown, name: unknown) => {
                            const n = Number(val);
                            if (name === 'spend') return [formatINR(n, 0), 'Ad Spend'];
                            return [n.toLocaleString('en-IN'), 'Meta Leads'];
                          }}
                        />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="spend"
                          stroke="#A855F7"
                          strokeWidth={2.5}
                          fill="url(#spendAreaGrad2)"
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="leads"
                          stroke="#38BDF8"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#38BDF8' }}
                        />
                      </ComposedChart>
                    ) : trendTab === 'sales_conversions' ? (
                      <BarChart
                        data={activeTrendSeries}
                        margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                        <XAxis
                          dataKey="periodLabel"
                          stroke="#94A3B8"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip
                          cursor={{ fill: 'rgba(244,114,182,0.08)' }}
                          contentStyle={{
                            backgroundColor: '#0C091F',
                            border: '1px solid rgba(244,114,182,0.35)',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                          formatter={(val: unknown, name: unknown) => [
                            Number(val).toLocaleString('en-IN'),
                            name === 'purchases' ? 'Website Purchases' : 'Total Website Conversions',
                          ]}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Bar
                          dataKey="purchases"
                          name="Website Purchases"
                          fill="#F472B6"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="websiteConversions"
                          name="Total Website Conversions"
                          fill="#C084FC"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    ) : trendTab === 'cpl' ? (
                      <AreaChart
                        data={activeTrendSeries.filter((p) => p.avgCpl !== null)}
                        margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="cplAreaGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#34D399" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#34D399" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                        <XAxis
                          dataKey="periodLabel"
                          stroke="#94A3B8"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(v) => `₹${v}`}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0C091F',
                            border: '1px solid rgba(168,85,247,0.35)',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                          formatter={(val: unknown) => [formatINR(Number(val), 2), 'Weighted CPL']}
                        />
                        <Area
                          type="monotone"
                          dataKey="avgCpl"
                          stroke="#34D399"
                          strokeWidth={2.5}
                          fill="url(#cplAreaGrad2)"
                        />
                      </AreaChart>
                    ) : (
                      <AreaChart
                        data={activeTrendSeries}
                        margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="reachGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A855F7" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#A855F7" stopOpacity={0.02} />
                          </linearGradient>
                          <linearGradient id="imprGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                        <XAxis
                          dataKey="periodLabel"
                          stroke="#94A3B8"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(v) => `${v}M`}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0C091F',
                            border: '1px solid rgba(168,85,247,0.35)',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#F8FAFC',
                          }}
                          formatter={(val: unknown, name: unknown) => [
                            `${val}M`,
                            name === 'reachMillions'
                              ? 'Cumulative Reach (overlap may exist)'
                              : 'Impressions',
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="impressionsMillions"
                          stroke="#38BDF8"
                          strokeWidth={2}
                          fill="url(#imprGrad2)"
                        />
                        <Area
                          type="monotone"
                          dataKey="reachMillions"
                          stroke="#A855F7"
                          strokeWidth={2.5}
                          fill="url(#reachGrad2)"
                        />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* MODULE 3: CPL EFFICIENCY + SPEND VS RESULTS SCATTER + OBJECTIVE   */}
          {/* ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 4: Cost Per Lead (CPL) Analysis */}
            <div className="lg:col-span-5 glass-surface rounded-2xl p-6">
              <div className="mb-5">
                <h2 className="text-lg font-display font-bold text-white">
                  Cost Per Lead (CPL) Efficiency
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Lowest verified Cost Per Result campaigns ranked by acquisition efficiency
                </p>
              </div>
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={summary.charts.lowestCplCampaigns.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(168,85,247,0.12)"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      stroke="#94A3B8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${v}`}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={132}
                      stroke="#CBD5E1"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(52,211,153,0.08)' }}
                      contentStyle={{
                        backgroundColor: '#0C091F',
                        border: '1px solid rgba(52,211,153,0.35)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#F8FAFC',
                      }}
                      labelFormatter={(_l, payload) =>
                        payload?.[0]?.payload?.fullName || ''
                      }
                      formatter={(val: unknown) => [formatINR(Number(val), 2), 'Cost / Result']}
                    />
                    <Bar dataKey="value" fill="#34D399" radius={[0, 6, 6, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 5: Advertising Spend vs. Results Scatter Comparison */}
            <div className="lg:col-span-7 glass-surface rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-lg font-display font-bold text-white">
                    Advertising Spend vs. Results Comparison
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Each dot represents a verified conversion/traffic campaign (X: Spend, Y: Results)
                  </p>
                </div>
                <span className="text-[11px] font-mono text-[#D8B4FE]">
                  Top {summary.charts.spendVsResults.length} active-result campaigns
                </span>
              </div>

              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                    <XAxis
                      type="number"
                      dataKey="spend"
                      name="Ad Spend"
                      stroke="#94A3B8"
                      fontSize={11}
                      tickLine={false}
                      tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                    />
                    <YAxis
                      type="number"
                      dataKey="results"
                      name="Results"
                      stroke="#94A3B8"
                      fontSize={11}
                      tickLine={false}
                    />
                    <ZAxis type="number" dataKey="reach" range={[50, 320]} name="Reach" />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3', stroke: 'rgba(168,85,247,0.4)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as {
                          fullName: string;
                          category: string;
                          objective: string;
                          spend: number;
                          results: number;
                          resultLabel: string;
                          costPerResult: number;
                        };
                        return (
                          <div className="p-3 rounded-xl bg-[#0C091F] border border-purple-500/40 text-xs text-white shadow-xl max-w-[260px]">
                            <p className="font-semibold truncate">{d.fullName}</p>
                            <p className="text-[11px] text-[#D8B4FE] mb-2">
                              {d.category} · {d.objective}
                            </p>
                            <div className="space-y-1 font-mono tabular-nums text-[11px]">
                              <div className="flex justify-between gap-4">
                                <span className="text-slate-400">Spend:</span>
                                <span>{formatINR(d.spend, 0)}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-slate-400">{d.resultLabel}:</span>
                                <span>{d.results.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="flex justify-between gap-4">
                                <span className="text-slate-400">Cost / Result:</span>
                                <span className="text-emerald-400">
                                  {formatINR(d.costPerResult, 2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Scatter data={summary.charts.spendVsResults}>
                      {summary.charts.spendVsResults.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={getObjectiveColor(entry.objective)}
                          fillOpacity={0.85}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* MODULE 4: OBJECTIVE DISTRIBUTION + INTERACTIVE CAMPAIGN COMPARE   */}
          {/* ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 6: Campaign Objective Distribution */}
            <div className="lg:col-span-5 glass-surface rounded-2xl p-6">
              <div className="mb-4">
                <h2 className="text-lg font-display font-bold text-white">
                  Campaign Objective Distribution
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verified campaign share &amp; spend allocation by Meta objective
                </p>
              </div>

              <div className="h-[200px] w-full mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.charts.objectiveDistribution}
                      dataKey="count"
                      nameKey="objective"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {summary.charts.objectiveDistribution.map((entry) => (
                        <Cell key={entry.objective} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0C091F',
                        border: '1px solid rgba(168,85,247,0.35)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F8FAFC',
                      }}
                      formatter={(val: unknown, name: unknown) => [
                        `${val} campaigns`,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4">
                {summary.charts.objectiveDistribution.map((item) => (
                  <div
                    key={item.objective}
                    className="flex items-center justify-between text-xs gap-2"
                  >
                    <span className="flex items-center gap-2 text-slate-200 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.objective}</span>
                    </span>
                    <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                      <span className="text-slate-400">{formatINR(item.spend, 0)}</span>
                      <span className="text-white font-semibold w-8 text-right">
                        {item.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 7: Interactive Side-by-Side Campaign Comparison Studio */}
            <div className="lg:col-span-7 glass-surface rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                      <GitCompare className="w-4 h-4 text-[#D8B4FE]" />
                      <span>Interactive Campaign Comparison Studio</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Compare 2–5 individual campaigns side-by-side (or pin rows from the table below)
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090617] border border-purple-500/25">
                    {(
                      [
                        { id: 'amountSpent', label: 'Spend' },
                        { id: 'resultsCount', label: 'Results' },
                        { id: 'costPerResult', label: 'Cost/Res.' },
                        { id: 'reach', label: 'Reach (K)' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setCompareMetric(m.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          compareMetric === m.id
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Campaigns Chips + Live Search Adder */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {compareItems.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0C091E] border border-purple-500/30 text-[11px] text-slate-200 max-w-[200px]"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: getObjectiveColor(c.objective) }}
                      />
                      <span className="truncate">{c.campaignName}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${c.campaignName} from comparison`}
                        onClick={() => toggleCompareCampaign(c.id)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}

                  <div className="relative">
                    <input
                      type="text"
                      value={comparePickerQuery}
                      onChange={(e) => setComparePickerQuery(e.target.value)}
                      placeholder="+ Add campaign to compare..."
                      className="px-3 py-1 rounded-lg bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-[11px] text-white placeholder:text-slate-500 w-48"
                    />
                    {comparePickerResults.length > 0 && (
                      <div className="absolute left-0 top-full mt-1.5 w-72 z-30 rounded-xl bg-[#0C091F] border border-purple-500/40 shadow-2xl overflow-hidden">
                        {comparePickerResults.map((hit) => {
                          const already = compareIds.includes(hit.id);
                          return (
                            <button
                              key={hit.id}
                              type="button"
                              onClick={() => {
                                if (!already) toggleCompareCampaign(hit.id);
                                setComparePickerQuery('');
                                setComparePickerResults([]);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-purple-500/15 flex items-center justify-between gap-2 cursor-pointer border-b border-white/5 last:border-b-0"
                            >
                              <div className="min-w-0">
                                <p className="text-white font-medium truncate">
                                  {hit.campaignName}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {hit.objective} · {formatINR(hit.amountSpent, 0)}
                                </p>
                              </div>
                              <Plus className="w-3.5 h-3.5 text-[#D8B4FE] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-[235px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={compareChartData}
                      margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" />
                      <XAxis
                        dataKey="name"
                        stroke="#CBD5E1"
                        fontSize={10}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#94A3B8"
                        fontSize={11}
                        tickLine={false}
                        tickFormatter={(v) => {
                          if (compareMetric === 'amountSpent') return `₹${Math.round(v / 1000)}k`;
                          if (compareMetric === 'costPerResult') return `₹${v}`;
                          if (compareMetric === 'reach') return `${v}K`;
                          return `${v}`;
                        }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                        contentStyle={{
                          backgroundColor: '#0C091F',
                          border: '1px solid rgba(168,85,247,0.35)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#F8FAFC',
                        }}
                        labelFormatter={(_l, payload) =>
                          payload?.[0]?.payload?.fullName || ''
                        }
                        formatter={(val: unknown) => {
                          const n = Number(val);
                          if (compareMetric === 'amountSpent') return [formatINR(n, 0), 'Ad Spend'];
                          if (compareMetric === 'costPerResult')
                            return [formatINR(n, 2), 'Cost / Result'];
                          if (compareMetric === 'reach')
                            return [`${n.toLocaleString('en-IN')}K`, 'Reach'];
                          return [n.toLocaleString('en-IN'), 'Results'];
                        }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={42}>
                        {compareChartData.map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* MODULE 5: VERIFIED CAMPAIGN HIGHLIGHTS                            */}
          {/* ================================================================= */}
          <div className="glass-surface rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#D8B4FE]" />
                  <span>Verified Campaign Highlights</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Computed directly from eligible stored campaign records — click any available highlight to inspect its full campaign report
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {summary.charts.insights.map((ins) => (
                <button
                  key={ins.label}
                  type="button"
                  disabled={!ins.campaign}
                  onClick={() => {
                    if (ins.campaign) setReportCampaign(ins.campaign);
                  }}
                  className={`text-left p-4 rounded-xl bg-[#0A071A] border border-purple-500/20 transition-all ${
                    ins.campaign
                      ? 'hover:bg-purple-500/[0.1] hover:border-purple-400/50 cursor-pointer'
                      : 'opacity-85 cursor-default'
                  }`}
                >
                  <p className="text-[11px] font-medium text-[#D8B4FE] mb-1">{ins.label}</p>
                  <p
                    className={`font-display font-bold tabular-nums mb-1 ${
                      ins.available ? 'text-xl text-white' : 'text-sm font-mono text-slate-300'
                    }`}
                  >
                    {ins.metric}
                  </p>
                  <p className="text-xs text-slate-400 line-clamp-2">{ins.detail}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MODULE 6: SERVER-SIDE PAGINATED CAMPAIGN DATA TABLE                 */}
      {/* =================================================================== */}
      <section className="section-glow-divider py-12 bg-[#060510]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="glass-surface rounded-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-purple-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-bold text-white">
                  Indexed Verified Campaign Explorer (Server-Paginated)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Showing{' '}
                  <strong className="text-white tabular-nums">
                    {rangeStart.toLocaleString('en-IN')}–{rangeEnd.toLocaleString('en-IN')}
                  </strong>{' '}
                  of{' '}
                  <strong className="text-[#D8B4FE] tabular-nums">
                    {totalFilteredRows.toLocaleString('en-IN')}
                  </strong>{' '}
                  matching records · Click any row for full report or pin to Compare Studio
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Filter className="w-3.5 h-3.5 text-[#D8B4FE]" />
                  <span>Rows / page:</span>
                  <select
                    aria-label="Rows per page"
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg bg-[#090617] border border-purple-500/25 text-xs text-white cursor-pointer"
                  >
                    {[10, 15, 25, 50, 100].map((sz) => (
                      <option key={sz} value={sz} className="bg-[#0B081D]">
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1060px]">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400 bg-[#0A071A]">
                    <th className="py-3.5 px-3 font-semibold w-10 text-center">Cmp</th>
                    <th className="py-3.5 px-4 font-semibold">Campaign Name</th>
                    <th className="py-3.5 px-3 font-semibold">Objective</th>
                    <th className="py-3.5 px-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort('launchDateIso')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Launch</span>
                        {renderSortIcon('launchDateIso')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('amountSpent')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Spend</span>
                        {renderSortIcon('amountSpent')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('resultsCount')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Results</span>
                        {renderSortIcon('resultsCount')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('costPerResult')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Cost / Result</span>
                        {renderSortIcon('costPerResult')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('reach')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Reach</span>
                        {renderSortIcon('reach')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('impressions')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Impressions</span>
                        {renderSortIcon('impressions')}
                      </button>
                    </th>
                    <th className="py-3.5 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('frequency')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <span>Freq.</span>
                        {renderSortIcon('frequency')}
                      </button>
                    </th>
                    <th className="py-3.5 px-4 font-semibold text-right">Derived CPM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {pageLoading && tableRows.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        Loading indexed campaign records...
                      </td>
                    </tr>
                  ) : tableRows.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        No campaigns match your active filters.
                      </td>
                    </tr>
                  ) : (
                    tableRows.map((row) => {
                      const cpm = getStoredDerivedCpm(row);
                      const isPinned = compareIds.includes(row.id);
                      return (
                        <tr
                          key={row.id}
                          onClick={() => setReportCampaign(row)}
                          className="hover:bg-purple-500/[0.08] transition-colors cursor-pointer"
                        >
                          <td
                            className="py-3.5 px-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              title={
                                isPinned
                                  ? 'Pinned in Comparison Studio'
                                  : 'Pin to Comparison Studio'
                              }
                              onClick={() => toggleCompareCampaign(row.id)}
                              className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto cursor-pointer transition-colors ${
                                isPinned
                                  ? 'bg-[#7C3AED] border-[#A855F7] text-white'
                                  : 'border-white/15 text-slate-500 hover:border-purple-400 hover:text-white'
                              }`}
                            >
                              <GitCompare className="w-3 h-3" />
                            </button>
                          </td>
                          <td className="py-3.5 px-4 max-w-[260px]">
                            <p className="font-medium text-white truncate" title={row.campaignName}>
                              {row.campaignName}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {row.businessCategory} ·{' '}
                              <span
                                className={
                                  row.status === 'Active' ? 'text-emerald-400' : 'text-slate-500'
                                }
                              >
                                {row.status}
                              </span>
                            </p>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-slate-200">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: getObjectiveColor(row.objective) }}
                              />
                              <span>{row.objective}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap font-mono text-slate-400">
                            {row.launchDateLabel}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono font-semibold text-white tabular-nums whitespace-nowrap">
                            {formatINR(row.amountSpent, 2)}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-slate-200 tabular-nums whitespace-nowrap">
                            <div>{row.resultsCount.toLocaleString('en-IN')}</div>
                            <div className="text-[10px] text-slate-400">{row.resultLabel}</div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#D8B4FE] tabular-nums whitespace-nowrap">
                            {formatINR(row.costPerResult, 2)}
                            <span className="text-[10px] text-slate-400 font-normal ml-0.5">
                              {row.costPerResultUnit}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {row.reach.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {row.impressions !== null
                              ? row.impressions.toLocaleString('en-IN')
                              : '—'}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {row.frequency.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {cpm !== null ? formatINR(cpm, 2) : '—'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Server-Side Pagination Controls */}
            <div className="p-4 sm:p-5 border-t border-purple-500/20 flex flex-wrap items-center justify-between gap-4 bg-[#0A071A]">
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                Page <strong className="text-white">{page}</strong> of{' '}
                <strong className="text-white">{totalPages.toLocaleString('en-IN')}</strong>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(1)}
                  aria-label="First page"
                  className="w-8 h-8 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="px-3 h-8 rounded-lg border border-white/15 hover:border-purple-400 inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="px-3 h-8 rounded-lg border border-white/15 hover:border-purple-400 inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage(totalPages)}
                  aria-label="Last page"
                  className="w-8 h-8 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* PRESERVED STRATEGIC INDUSTRY CASE STUDY PLAYBOOKS                 */}
          {/* ================================================================= */}
          {metaAdsCases.length > 0 && (
            <div className="mt-14 pt-12 border-t border-purple-500/20">
              <div className="mb-6">
                <p className="text-xs font-medium text-[#D8B4FE] mb-1">
                  Industry Funnel Playbooks
                </p>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
                  Strategic Account Case Studies
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {metaAdsCases.map((item) => {
                  const isExpanded = expandedCaseId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="glass-surface rounded-2xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-xs text-[#D8B4FE] mb-1">
                          {item.industry} · {item.objective}
                        </p>
                        <h3 className="text-lg font-display font-bold text-white mb-4">
                          {item.title}
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 mb-4 border-b border-white/10">
                          <div>
                            <p className="text-[11px] text-slate-400">Ad Spend</p>
                            <p className="text-sm font-mono font-semibold text-white tabular-nums">
                              {item.totalSpend || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-400">
                              {item.primaryMetricLabel}
                            </p>
                            <p className="text-sm font-mono font-semibold text-white tabular-nums">
                              {item.primaryMetricValue}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-400">Cost / Result</p>
                            <p className="text-sm font-mono font-semibold text-[#D8B4FE] tabular-nums">
                              {item.costPerResult || '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-400">Reach</p>
                            <p className="text-sm font-mono font-semibold text-white tabular-nums">
                              {item.totalReach || '—'}
                            </p>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="space-y-3 text-xs text-slate-300 leading-relaxed mb-4">
                            <div>
                              <p className="font-semibold text-[#D8B4FE] mb-0.5">Strategy</p>
                              <p>{item.strategy}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#D8B4FE] mb-0.5">
                                Execution &amp; Optimization
                              </p>
                              <p>{item.execution}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#D8B4FE] mb-0.5">
                                Verified Results Summary
                              </p>
                              <p className="text-white">{item.resultsSummary}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#D8B4FE] mb-0.5">Key Learnings</p>
                              <p>{item.keyLearnings}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedCaseId(isExpanded ? null : item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] hover:text-white cursor-pointer"
                      >
                        <span>
                          {isExpanded
                            ? 'Hide Strategy Breakdown'
                            : 'Read Full Strategy Breakdown'}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
        </>
      )}

      {/* Modals */}
      {reportCampaign && (
        <CampaignReportModal
          campaign={reportCampaign}
          onClose={() => setReportCampaign(null)}
          onSelectConsultation={onSelectConsultation}
        />
      )}

      {showImportModal && (
        <AdminMetaCsvImportModal
          isAdmin={isAdmin}
          importedCount={lifetimeMetrics.importedCount}
          onClose={() => setShowImportModal(false)}
          onImported={() => setRefreshNonce((n) => n + 1)}
        />
      )}
    </div>
  );
}
