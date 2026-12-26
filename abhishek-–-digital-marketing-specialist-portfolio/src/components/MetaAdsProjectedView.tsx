import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Award,
  BarChart3,
  Database,
  Eye,
  FileBarChart2,
  Info,
  Layers,
  MousePointerClick,
  ShoppingBag,
  Smartphone,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  INVESTMENT_MODEL_ASSUMPTION_NOTE,
  PROJECTION_DISCLOSURE_TEXT,
  REACH_OVERLAP_DISCLOSURE_TEXT,
  formatCostMetric,
  formatIndianCountCompact,
  formatIndianCurrency,
  formatIndianCurrencyCompact,
  formatIndianCurrencyShort,
  type ComputedPortfolioPerformance,
} from '../data/portfolioPerformanceConfig';
import { TiltCard3D } from './Interactive3DPrimitives';

const TOOLTIP_STYLE = {
  backgroundColor: '#0C091F',
  border: '1px solid rgba(168,85,247,0.35)',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#F8FAFC',
};

type ForecastMetricKey =
  | 'projectedLeads'
  | 'projectedSales'
  | 'projectedAppInstalls'
  | 'projectedTrafficClicks'
  | 'projectedImpressions';

// ============================================================================
// 1. COMPACT HOMEPAGE PREVIEW (Synchronized with Centralized Config)
// ============================================================================
export function MetaAdsProjectedPreview({
  performance,
  storedRecordsCount,
  onNavigateToFull,
}: {
  performance: ComputedPortfolioPerformance;
  storedRecordsCount: number;
  onNavigateToFull?: () => void;
}) {
  const [chartTab, setChartTab] = useState<'spend' | 'efficiency'>('spend');

  const spendChartData = performance.objectives.map((obj) => ({
    name: obj.shortLabel,
    fullName: obj.label,
    budgetLakhs: Number((obj.budget / 100_000).toFixed(2)),
    budgetRaw: obj.budget,
    allocationPct: obj.allocationPct,
    color: obj.color,
  }));

  const efficiencyChartData = [
    { name: 'Lead CPL', value: Number(performance.leadGenerationCpl.toFixed(2)), color: '#A855F7', scope: 'Lead Spend / Leads' },
    { name: 'Sales CPA', value: Number(performance.salesCpa.toFixed(2)), color: '#F472B6', scope: 'Sales Spend / Purchases' },
    { name: 'Blended CPM', value: Number(performance.blendedCpm.toFixed(2)), color: '#C084FC', scope: 'Total Spend / Total Impr. × 1000' },
    { name: 'Aware. CPM', value: Number(performance.awarenessAssumedCpm.toFixed(2)), color: '#7C3AED', scope: 'Configured Awareness CPM' },
    { name: 'App CPI', value: Number(performance.appInstallCpi.toFixed(2)), color: '#34D399', scope: 'App Spend / Installs' },
    { name: 'Traffic CPC', value: Number(performance.trafficCpc.toFixed(2)), color: '#38BDF8', scope: 'Traffic Spend / Clicks' },
  ];

  const kpiCards = [
    {
      label: 'Projected Ad Spend',
      value: performance.formatted.totalSpendShort,
      sub: `${performance.config.clientsServed} clients × ${performance.formatted.monthlySpendPerClient}/mo × ${performance.config.activeMonthsAssumption}m`,
    },
    {
      label: 'Projected Leads',
      value: performance.formatted.projectedLeads,
      sub: `${performance.formatted.leadGenCpl} weighted CPL · ${performance.config.budgetAllocation.leadGenerationPct}% budget`,
    },
    {
      label: 'Projected Sales',
      value: performance.formatted.projectedSales,
      sub: `${performance.formatted.salesCpa} implied CPA · ${performance.config.budgetAllocation.salesConversionPct}% budget`,
    },
    {
      label: 'Projected App Installs',
      value: performance.formatted.projectedAppInstalls,
      sub: `${performance.formatted.appInstallCpi} implied CPI · ${performance.config.budgetAllocation.appInstallsPct}% budget`,
    },
    {
      label: 'Projected Traffic Clicks',
      value: performance.formatted.projectedTrafficClicks,
      sub: `${performance.formatted.trafficCpc} implied CPC · ${performance.config.budgetAllocation.trafficPct}% budget`,
    },
    {
      label: 'Blended Impressions',
      value: performance.formatted.totalImpressionsShort,
      sub: `Est. cum. reach ${performance.formatted.cumulativeReachRangeShort}`,
    },
  ];

  return (
    <section
      id="meta-ads"
      className="section-glow-divider py-6 lg:py-7 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510] relative z-10"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-3">
          <div className="max-w-3xl">
            <p className="text-[11px] sm:text-xs font-medium text-[#D8B4FE] mb-0.5">
              {performance.formatted.campaignExperience} Stated Campaign Experience · {performance.formatted.clientsServed} Clients Served
            </p>
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-display font-bold tracking-tight mb-1 text-balance">
              <span className="text-white">Meta Ads </span>
              <span className="text-neon-gradient">Performance Overview</span>
            </h2>
            <p className="text-xs leading-snug text-slate-300">
              Centralized multi-objective performance projection model derived automatically from stated business assumptions, paired separately with {storedRecordsCount.toLocaleString('en-IN')} stored historical campaign records.
            </p>
          </div>

          {onNavigateToFull && (
            <button
              type="button"
              onClick={onNavigateToFull}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full btn-neon-primary text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
            >
              <FileBarChart2 className="w-3.5 h-3.5" />
              <span>Open Full Analytics Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Clean 3-Way Scope Separator */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400 mb-2.5 pb-2 border-b border-purple-500/15">
          <span>
            <strong className="text-white">{performance.formatted.campaignExperience} Campaigns Run</strong>{' '}
            (Stated Experience)
          </span>
          <span aria-hidden="true" className="text-purple-500/60">·</span>
          <span>
            Planning Model Investment:{' '}
            <strong className="text-[#D8B4FE] tabular-nums">{performance.formatted.totalSpendShort}</strong>{' '}
            (Illustrative Projection)
          </span>
          <span aria-hidden="true" className="text-purple-500/60">·</span>
          <span>
            Stored Historical Records:{' '}
            <strong className="text-slate-200 tabular-nums">{storedRecordsCount.toLocaleString('en-IN')}</strong>{' '}
            (Audited Separately)
          </span>
        </div>

        {/* Synchronized 6-KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-3">
          {kpiCards.map((card) => (
            <TiltCard3D
              key={card.label}
              intensity={4}
              className="glass-surface glass-surface-hover rounded-xl p-2.5"
            >
              <p className="text-[10.5px] font-medium text-slate-400 leading-tight">
                {card.label}
              </p>
              <p className="text-base sm:text-lg font-display font-bold text-neon-gradient tracking-tight tabular-nums leading-tight mt-0.5">
                {card.value}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
                {card.sub}
              </p>
            </TiltCard3D>
          ))}
        </div>

        {/* Synchronized Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-2">
          <div className="lg:col-span-7 glass-surface rounded-xl p-3 sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <h3 className="text-sm font-display font-semibold text-white leading-tight">
                  {chartTab === 'spend'
                    ? 'Projected Advertising Spend by Objective'
                    : 'Projected Cost Per Result Comparison'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {chartTab === 'spend'
                    ? `100% allocated across 5 Meta Ads objectives totaling ${performance.formatted.totalSpendShort}`
                    : 'Formula-derived implied unit costs scoped to each objective'}
                </p>
              </div>
              <div className="inline-flex items-center p-0.5 rounded-full bg-[#090617] border border-purple-500/25">
                <button
                  type="button"
                  onClick={() => setChartTab('spend')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    chartTab === 'spend'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Budget Split
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('efficiency')}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    chartTab === 'efficiency'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Unit Costs
                </button>
              </div>
            </div>

            <div className="h-[168px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartTab === 'spend' ? (
                  <BarChart
                    data={spendChartData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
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
                      tickFormatter={(v) => `₹${v}L`}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={96}
                      stroke="#CBD5E1"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(_val: unknown, _name: unknown, props: { payload?: { budgetRaw?: number; allocationPct?: number } }) => {
                        const raw = props?.payload?.budgetRaw ?? 0;
                        const pct = props?.payload?.allocationPct ?? 0;
                        return [`${formatIndianCurrencyCompact(raw)} (${pct}%)`, 'Projected Spend'];
                      }}
                      labelFormatter={(_l, payload) => payload?.[0]?.payload?.fullName || ''}
                    />
                    <Bar dataKey="budgetLakhs" radius={[0, 6, 6, 0]} maxBarSize={24}>
                      {spendChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <BarChart
                    data={efficiencyChartData}
                    margin={{ top: 8, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(168,85,247,0.12)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      stroke="#CBD5E1"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${v}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val: unknown, _n: unknown, props: { payload?: { scope?: string } }) => [
                        `${formatCostMetric(Number(val))}`,
                        props?.payload?.scope || 'Cost Metric',
                      ]}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={36}>
                      {efficiencyChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 glass-surface rounded-xl p-3 sm:p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div>
                <h3 className="text-sm font-display font-semibold text-white leading-tight">
                  Budget Allocation Mix
                </h3>
                <p className="text-[11px] text-slate-400">
                  Total: {performance.formatted.totalSpendShort} ({performance.allocationSumPct.toFixed(0)}%)
                </p>
              </div>
              {onNavigateToFull && (
                <button
                  type="button"
                  onClick={onNavigateToFull}
                  className="text-[11px] font-semibold text-[#D8B4FE] hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Full 10-Module Suite</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-12 items-center gap-2.5">
              <div className="col-span-5 h-[130px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={performance.objectives}
                      dataKey="budget"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={54}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {performance.objectives.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val: unknown, name: unknown) => [
                        formatIndianCurrencyCompact(Number(val)),
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="col-span-7 space-y-1">
                {performance.objectives.map((obj) => (
                  <div key={obj.key} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-200 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: obj.color }}
                      />
                      <span className="truncate">{obj.shortLabel}</span>
                    </span>
                    <span className="font-mono text-white tabular-nums shrink-0">
                      {obj.allocationPct}% · {formatIndianCurrencyShort(obj.budget)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10.5px] text-slate-400">
              <span>Cumulative Reach: {performance.formatted.cumulativeReachRangeShort}</span>
              <span>Audience overlap may exist</span>
            </div>
          </div>
        </div>

        {/* Discreet Projection Disclosure */}
        <p className="text-[10px] text-slate-500 text-center max-w-5xl mx-auto leading-tight">
          {PROJECTION_DISCLOSURE_TEXT}
        </p>
      </div>
    </section>
  );
}

// ============================================================================
// 2. FULL 10-MODULE PROJECTED PERFORMANCE DASHBOARD (/meta-ads)
// ============================================================================
export function MetaAdsProjectedFullDashboard({
  performance,
  storedRecordsCount,
  onSwitchToHistorical,
  onSelectConsultation,
}: {
  performance: ComputedPortfolioPerformance;
  storedRecordsCount: number;
  onSwitchToHistorical: () => void;
  onSelectConsultation?: (serviceTitle?: string) => void;
}) {
  const [forecastMetric, setForecastMetric] = useState<ForecastMetricKey>('projectedLeads');

  const spendBarData = performance.objectives.map((obj) => ({
    name: obj.shortLabel,
    fullName: obj.label,
    budgetLakhs: Number((obj.budget / 100_000).toFixed(2)),
    budgetRaw: obj.budget,
    allocationPct: obj.allocationPct,
    color: obj.color,
  }));

  const costComparisonData = [
    {
      metric: 'Sales CPA',
      value: Number(performance.salesCpa.toFixed(2)),
      color: '#F472B6',
      formula: `${performance.formatted.salesSpendShort} ÷ ${performance.formatted.projectedSales} purchases`,
    },
    {
      metric: 'Lead CPL',
      value: Number(performance.leadGenerationCpl.toFixed(2)),
      color: '#A855F7',
      formula: `${performance.formatted.leadGenSpendShort} ÷ ${performance.formatted.projectedLeads} leads`,
    },
    {
      metric: 'Blended CPM',
      value: Number(performance.blendedCpm.toFixed(2)),
      color: '#C084FC',
      formula: `${performance.formatted.totalSpendShort} ÷ ${performance.formatted.totalImpressionsShort} × 1,000`,
    },
    {
      metric: 'Awareness CPM',
      value: Number(performance.awarenessAssumedCpm.toFixed(2)),
      color: '#7C3AED',
      formula: 'Configured Awareness-only CPM assumption',
    },
    {
      metric: 'App Install CPI',
      value: Number(performance.appInstallCpi.toFixed(2)),
      color: '#34D399',
      formula: `${performance.formatted.appInstallsSpendShort} ÷ ${performance.formatted.projectedAppInstalls} installs`,
    },
    {
      metric: 'Traffic CPC',
      value: Number(performance.trafficCpc.toFixed(2)),
      color: '#38BDF8',
      formula: `${performance.formatted.trafficSpendShort} ÷ ${performance.formatted.projectedTrafficClicks} clicks`,
    },
  ];

  const forecastMetricOptions: Array<{
    key: ForecastMetricKey;
    label: string;
    color: string;
    formatValue: (v: number) => string;
  }> = [
    {
      key: 'projectedLeads',
      label: 'Projected Leads',
      color: '#A855F7',
      formatValue: (v) => Math.round(v).toLocaleString('en-IN'),
    },
    {
      key: 'projectedSales',
      label: 'Projected Sales',
      color: '#F472B6',
      formatValue: (v) => Math.round(v).toLocaleString('en-IN'),
    },
    {
      key: 'projectedAppInstalls',
      label: 'App Installs',
      color: '#34D399',
      formatValue: (v) => Math.round(v).toLocaleString('en-IN'),
    },
    {
      key: 'projectedTrafficClicks',
      label: 'Traffic Clicks',
      color: '#38BDF8',
      formatValue: (v) => Math.round(v).toLocaleString('en-IN'),
    },
    {
      key: 'projectedImpressions',
      label: 'Impressions',
      color: '#C084FC',
      formatValue: (v) => formatIndianCountCompact(v),
    },
  ];

  const activeForecastOpt =
    forecastMetricOptions.find((o) => o.key === forecastMetric) || forecastMetricOptions[0];

  const forecastSeries = performance.fourYearForecast.map((pt) => ({
    ...pt,
    spendLakhs: Number((pt.projectedSpend / 100_000).toFixed(2)),
    impressionsCrore: Number((pt.projectedImpressions / 10_000_000).toFixed(2)),
  }));

  const impressionsComparisonData = [
    {
      label: 'Overall Blended Impr.',
      crores: Number((performance.config.projectedImpressions / 10_000_000).toFixed(2)),
      color: '#A855F7',
      note: `Across all 5 objectives (${performance.formatted.totalSpendShort})`,
    },
    {
      label: 'Awareness-Only Impr.',
      crores: Number((performance.awarenessProjectedImpressions / 10_000_000).toFixed(2)),
      color: '#7C3AED',
      note: `${performance.formatted.awarenessSpendShort} @ ${performance.formatted.awarenessCpm} configured CPM`,
    },
    {
      label: 'Cum. Reach (High Est.)',
      crores: Number((performance.cumulativeReachMax / 10_000_000).toFixed(2)),
      color: '#38BDF8',
      note: 'Cumulative reach with audience overlap',
    },
    {
      label: 'Cum. Reach (Low Est.)',
      crores: Number((performance.cumulativeReachMin / 10_000_000).toFixed(2)),
      color: '#34D399',
      note: 'Conservative cumulative reach bound',
    },
  ];

  return (
    <div className="space-y-8">
      {/* =================================================================== */}
      {/* MODULE 1: EXECUTIVE PERFORMANCE OVERVIEW (3-WAY SEPARATION)         */}
      {/* =================================================================== */}
      <div className="glass-surface rounded-2xl p-6 sm:p-8 border border-purple-400/35 bg-gradient-to-br from-purple-600/12 via-[#110C28] to-[#080616]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6 mb-6 border-b border-white/10">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#D8B4FE] mb-2">
              Module 01 · Executive Performance Overview
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight leading-snug text-balance">
              {performance.formatted.campaignExperience} Campaigns.{' '}
              <span className="text-neon-gradient">
                {performance.formatted.clientsServed} Clients Served.
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              {INVESTMENT_MODEL_ASSUMPTION_NOTE}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-[#090617] border border-purple-400/35">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-medium text-[#D8B4FE]">
                  Stated Experience
                </span>
                <Award className="w-3.5 h-3.5 text-[#D8B4FE] shrink-0" />
              </div>
              <p className="text-2xl font-display font-bold text-neon-gradient tabular-nums">
                {performance.formatted.campaignExperience}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                Campaigns Run · {performance.formatted.clientsServed} Clients · {performance.formatted.experienceYears} Yrs
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#090617] border border-purple-500/25">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-medium text-slate-200">
                  Projected Ad Investment
                </span>
                <TrendingUp className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
              </div>
              <p className="text-2xl font-display font-bold text-white tabular-nums">
                {performance.formatted.totalSpendShort}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                {performance.config.clientsServed} × {performance.formatted.monthlySpendPerClient}/mo × {performance.config.activeMonthsAssumption} mo
              </p>
            </div>

            <button
              type="button"
              onClick={onSwitchToHistorical}
              className="text-left p-4 rounded-xl bg-[#090617] border border-white/10 hover:border-purple-400/45 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-medium text-slate-300">
                  Stored Historical Records
                </span>
                <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </div>
              <p className="text-2xl font-display font-bold text-white tabular-nums">
                {storedRecordsCount.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-[#D8B4FE] group-hover:text-white mt-1 leading-snug inline-flex items-center gap-1">
                <span>Inspect Audited Records</span>
                <ArrowRight className="w-3 h-3" />
              </p>
            </button>
          </div>
        </div>

        {/* Full Executive KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            {
              label: 'Projected Total Spend',
              value: performance.formatted.totalSpendShort,
              sub: performance.formatted.totalSpendFull,
            },
            {
              label: 'Projected Meta Leads',
              value: performance.formatted.projectedLeads,
              sub: `${performance.formatted.leadGenCpl} Weighted CPL`,
            },
            {
              label: 'Projected Purchases',
              value: performance.formatted.projectedSales,
              sub: `${performance.formatted.salesCpa} Implied CPA`,
            },
            {
              label: 'Projected App Installs',
              value: performance.formatted.projectedAppInstalls,
              sub: `${performance.formatted.appInstallCpi} Implied CPI`,
            },
            {
              label: 'Projected Traffic Clicks',
              value: performance.formatted.projectedTrafficClicks,
              sub: `${performance.formatted.trafficCpc} Implied CPC`,
            },
            {
              label: 'Blended Impressions',
              value: performance.formatted.totalImpressionsShort,
              sub: `${performance.formatted.blendedCpm} Formula CPM`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10"
            >
              <p className="text-[11px] text-slate-400 mb-1 truncate" title={item.label}>
                {item.label}
              </p>
              <p className="text-lg sm:text-xl font-display font-bold text-white tabular-nums">
                {item.value}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate" title={item.sub}>
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULE 2: ADVERTISING BUDGET DISTRIBUTION (100% = ₹4.80 CRORE)      */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-surface rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-[11px] font-medium text-[#D8B4FE]">Module 02 · Budget Mix</p>
              <h3 className="text-lg font-display font-bold text-white">
                Advertising Budget Allocation
              </h3>
            </div>
            <span className="text-xs font-mono text-emerald-300 tabular-nums">
              {performance.allocationSumPct.toFixed(0)}% = {performance.formatted.totalSpendShort}
            </span>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={performance.objectives}
                  dataKey="budget"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2.5}
                  stroke="none"
                >
                  {performance.objectives.map((obj) => (
                    <Cell key={obj.key} fill={obj.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val: unknown, name: unknown) => [
                    `${formatIndianCurrency(Number(val), 0)} (${formatIndianCurrencyCompact(Number(val))})`,
                    String(name),
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-3 pt-3 border-t border-white/10">
            {performance.objectives.map((obj) => (
              <div key={obj.key} className="flex items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-2 text-slate-200">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: obj.color }}
                  />
                  <span>{obj.label}</span>
                </span>
                <span className="font-mono text-white tabular-nums">
                  {obj.allocationPct}% · {formatIndianCurrencyCompact(obj.budget)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 glass-surface rounded-2xl p-6 flex flex-col justify-between">
          <div className="mb-4">
            <p className="text-[11px] font-medium text-[#D8B4FE]">Synchronized Spend Graph</p>
            <h3 className="text-lg font-display font-bold text-white">
              Advertising Spend by Objective (₹ Lakhs)
            </h3>
            <p className="text-xs text-slate-400">
              Every bar computes directly from Total Projected Spend × Allocation %.
            </p>
          </div>

          <div className="h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendBarData} margin={{ top: 10, right: 16, left: 6, bottom: 4 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(168,85,247,0.12)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#CBD5E1"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${v}L`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(_v: unknown, _n: unknown, props: { payload?: { budgetRaw?: number; allocationPct?: number } }) => [
                    `${formatIndianCurrency(props?.payload?.budgetRaw ?? 0, 0)} (${props?.payload?.allocationPct ?? 0}%)`,
                    'Allocated Spend',
                  ]}
                  labelFormatter={(_l, payload) => payload?.[0]?.payload?.fullName || ''}
                />
                <Bar dataKey="budgetLakhs" radius={[8, 8, 0, 0]} maxBarSize={54}>
                  {spendBarData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">Assumed Clients</span>
              <strong className="text-white font-mono">{performance.formatted.clientsServed}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Monthly Spend / Client</span>
              <strong className="text-white font-mono">{performance.formatted.monthlySpendPerClient}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Active Period Assumption</span>
              <strong className="text-white font-mono">{performance.config.activeMonthsAssumption} Months</strong>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULES 3, 4, 5, 6: OBJECTIVE PERFORMANCE CARDS + MINI FORECASTS    */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module 3: Lead Generation */}
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="text-[11px] font-medium text-[#D8B4FE]">Module 03 · Lead Generation ({performance.config.budgetAllocation.leadGenerationPct}%)</p>
              <h3 className="text-lg font-display font-bold text-white">
                Projected Lead Generation Performance
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-[#C084FC] shrink-0">
              <Target className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Lead Spend</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.leadGenSpendShort}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-purple-400/30">
              <p className="text-[11px] text-slate-400">Projected Leads</p>
              <p className="text-base font-display font-bold text-neon-gradient tabular-nums mt-0.5">
                {performance.formatted.projectedLeads}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Weighted CPL</p>
              <p className="text-base font-display font-bold text-emerald-300 tabular-nums mt-0.5">
                {performance.formatted.leadGenCpl}
              </p>
            </div>
          </div>

          <div className="h-[165px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.1)" vertical={false} />
                <XAxis dataKey="yearLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown) => [Number(v).toLocaleString('en-IN'), 'Illustrative Leads']}
                />
                <Area type="monotone" dataKey="projectedLeads" stroke="#A855F7" strokeWidth={2.2} fill="url(#leadFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Formula: {performance.formatted.leadGenSpendShort} ÷ {performance.formatted.projectedLeads} leads = {performance.formatted.leadGenCpl} weighted CPL.
          </p>
        </div>

        {/* Module 4: Sales & Conversion */}
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="text-[11px] font-medium text-pink-300">Module 04 · Sales &amp; Conversions ({performance.config.budgetAllocation.salesConversionPct}%)</p>
              <h3 className="text-lg font-display font-bold text-white">
                Projected Sales &amp; Conversion Overview
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-400/30 flex items-center justify-center text-pink-300 shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Sales Spend</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.salesSpendShort}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-pink-400/30">
              <p className="text-[11px] text-slate-400">Projected Sales</p>
              <p className="text-base font-display font-bold text-pink-300 tabular-nums mt-0.5">
                {performance.formatted.projectedSales}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Implied CPA</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.salesCpa}
              </p>
            </div>
          </div>

          <div className="h-[165px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,114,182,0.1)" vertical={false} />
                <XAxis dataKey="yearLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown) => [Number(v).toLocaleString('en-IN'), 'Illustrative Purchases']}
                />
                <Bar dataKey="projectedSales" fill="#F472B6" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Formula: {performance.formatted.salesSpendShort} ÷ {performance.formatted.projectedSales} purchases = {performance.formatted.salesCpa} implied CPA.
          </p>
        </div>

        {/* Module 5: App Install Performance */}
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="text-[11px] font-medium text-emerald-300">Module 05 · App Installs ({performance.config.budgetAllocation.appInstallsPct}%)</p>
              <h3 className="text-lg font-display font-bold text-white">
                Projected App Install Performance
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">App Spend</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.appInstallsSpendShort}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-emerald-400/30">
              <p className="text-[11px] text-slate-400">App Installs</p>
              <p className="text-base font-display font-bold text-emerald-300 tabular-nums mt-0.5">
                {performance.formatted.projectedAppInstalls}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Implied CPI</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.appInstallCpi}
              </p>
            </div>
          </div>

          <div className="h-[165px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={forecastSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" vertical={false} />
                <XAxis dataKey="yearLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown) => [Number(v).toLocaleString('en-IN'), 'Illustrative Installs']}
                />
                <Bar dataKey="projectedAppInstalls" fill="#34D399" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Formula: {performance.formatted.appInstallsSpendShort} ÷ {performance.formatted.projectedAppInstalls} installs = {performance.formatted.appInstallCpi} implied CPI.
          </p>
        </div>

        {/* Module 6: Traffic Performance */}
        <div className="glass-surface rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="text-[11px] font-medium text-sky-300">Module 06 · Traffic Campaigns ({performance.config.budgetAllocation.trafficPct}%)</p>
              <h3 className="text-lg font-display font-bold text-white">
                Projected Website &amp; Profile Traffic
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
              <MousePointerClick className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Traffic Spend</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.trafficSpendShort}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-sky-400/30">
              <p className="text-[11px] text-slate-400">Projected Clicks</p>
              <p className="text-base font-display font-bold text-sky-300 tabular-nums mt-0.5">
                {performance.formatted.projectedTrafficClicks}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#090617] border border-white/10">
              <p className="text-[11px] text-slate-400">Implied CPC</p>
              <p className="text-base font-display font-bold text-white tabular-nums mt-0.5">
                {performance.formatted.trafficCpc}
              </p>
            </div>
          </div>

          <div className="h-[165px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="clickFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" vertical={false} />
                <XAxis dataKey="yearLabel" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown) => [Number(v).toLocaleString('en-IN'), 'Illustrative Clicks']}
                />
                <Area type="monotone" dataKey="projectedTrafficClicks" stroke="#38BDF8" strokeWidth={2.2} fill="url(#clickFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Formula: {performance.formatted.trafficSpendShort} ÷ {performance.formatted.projectedTrafficClicks} clicks = {performance.formatted.trafficCpc} implied CPC.
          </p>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULE 7: IMPRESSIONS & CUMULATIVE REACH ANALYTICS                  */}
      {/* =================================================================== */}
      <div className="glass-surface rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-medium text-[#D8B4FE] mb-1">
              Module 07 · Impressions &amp; Cumulative Reach (Separated Scopes)
            </p>
            <h3 className="text-xl font-display font-bold text-white">
              Overall Blended Impressions, Brand Awareness Scope &amp; Cumulative Reach
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-300 tabular-nums">
            Implied Blended Frequency: {performance.impliedFrequencyMin.toFixed(2)}x – {performance.impliedFrequencyMax.toFixed(2)}x
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3.5">
            <div className="p-4 rounded-xl bg-[#090617] border border-purple-400/30 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#D8B4FE] font-medium flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Overall Blended Impressions (All Objectives)</span>
                </p>
                <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                  {performance.formatted.totalImpressionsShort}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Formula Blended CPM: <strong className="text-slate-200">{performance.formatted.blendedCpm}</strong>{' '}
                  ({formatIndianCurrency(performance.blendedCostPerImpression, 2)} / impr. = Total Spend ÷ Total Impr. × 1,000)
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#090617] border border-violet-500/25 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-violet-300 font-medium flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Brand Awareness-Only Impressions ({performance.config.budgetAllocation.brandAwarenessPct}% Budget)</span>
                </p>
                <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                  {performance.formatted.awarenessImpressionsShort}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Calculated separately from {performance.formatted.awarenessSpendShort} Awareness budget @ configured{' '}
                  <strong className="text-slate-200">{performance.formatted.awarenessCpm}</strong> CPM (never mixed with blended CPM).
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#090617] border border-sky-500/25">
              <p className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Estimated Cumulative Campaign Reach</span>
              </p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                {performance.formatted.cumulativeReachRangeShort}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {REACH_OVERLAP_DISCLOSURE_TEXT}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impressionsComparisonData}
                layout="vertical"
                margin={{ top: 6, right: 24, left: 10, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v} Cr`}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={136}
                  stroke="#CBD5E1"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown, _n: unknown, props: { payload?: { note?: string } }) => [
                    `${v} Crore`,
                    props?.payload?.note || 'Volume',
                  ]}
                />
                <Bar dataKey="crores" radius={[0, 8, 8, 0]} maxBarSize={30}>
                  {impressionsComparisonData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULE 8 & 9: COST EFFICIENCY + 4-YEAR ILLUSTRATIVE FORECAST        */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Module 8: Cost Efficiency Comparison */}
        <div className="lg:col-span-5 glass-surface rounded-2xl p-6">
          <p className="text-[11px] font-medium text-[#D8B4FE] mb-1">
            Module 08 · Cost Efficiency Analysis
          </p>
          <h3 className="text-lg font-display font-bold text-white mb-1">
            Cost Per Result Comparison (₹)
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            All unit costs computed strictly via formula from matching objective spend.
          </p>

          <div className="h-[235px] w-full mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={costComparisonData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" horizontal={false} />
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
                  dataKey="metric"
                  width={98}
                  stroke="#CBD5E1"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(168,85,247,0.08)' }}
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v: unknown, _n: unknown, props: { payload?: { formula?: string } }) => [
                    formatCostMetric(Number(v)),
                    props?.payload?.formula || 'Formula',
                  ]}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {costComparisonData.map((entry) => (
                    <Cell key={entry.metric} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-white/10 text-[11px]">
            {costComparisonData.map((row) => (
              <div key={row.metric} className="flex items-center justify-between gap-2 text-slate-300">
                <span className="truncate">{row.metric}</span>
                <span className="font-mono text-white shrink-0">{formatCostMetric(row.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Module 9: Explicitly Labelled 4-Year Illustrative Forecast */}
        <div className="lg:col-span-7 glass-surface rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-[11px] font-medium text-[#D8B4FE] mb-1">
                Module 09 · Illustrative 4-Year Forecast (Not Historical Data)
              </p>
              <h3 className="text-lg font-display font-bold text-white">
                Projected Spend &amp; Outcome Pacing Across 4 Years
              </h3>
              <p className="text-xs text-slate-400">
                Explicit forecast weights ({performance.config.fourYearForecastWeights.join('% / ')}% = 100%) summing identically to total projected KPIs.
              </p>
            </div>
            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#090617] border border-purple-500/25">
              {forecastMetricOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setForecastMetric(opt.key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    forecastMetric === opt.key
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[275px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={forecastSeries} margin={{ top: 10, right: 14, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(168,85,247,0.12)" vertical={false} />
                <XAxis dataKey="yearLabel" stroke="#CBD5E1" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  yAxisId="left"
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${v}L`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke={activeForecastOpt.color}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) =>
                    forecastMetric === 'projectedImpressions'
                      ? `${(v / 10_000_000).toFixed(0)}Cr`
                      : v >= 1000
                      ? `${Math.round(v / 1000)}k`
                      : `${v}`
                  }
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value: unknown, name: unknown) => {
                    if (name === 'spendLakhs') {
                      return [formatIndianCurrencyCompact(Number(value) * 100_000), 'Illustrative Spend'];
                    }
                    return [activeForecastOpt.formatValue(Number(value)), activeForecastOpt.label];
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="spendLakhs"
                  name="spendLakhs"
                  fill="rgba(124,58,237,0.55)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey={forecastMetric}
                  name={activeForecastOpt.label}
                  stroke={activeForecastOpt.color}
                  strokeWidth={2.8}
                  dot={{ r: 4.5, fill: activeForecastOpt.color, strokeWidth: 0 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-4 gap-2 text-center text-[11px]">
            {performance.fourYearForecast.map((pt) => (
              <div key={pt.yearLabel} className="p-2 rounded-lg bg-[#090617] border border-white/10">
                <p className="text-slate-400">{pt.yearLabel.split(' ')[0]} {pt.yearLabel.split(' ')[1]} ({pt.weightPct}%)</p>
                <p className="font-mono font-semibold text-white tabular-nums mt-0.5">
                  {formatIndianCurrencyShort(pt.projectedSpend)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MODULE 10: PROJECTED PERFORMANCE HIGHLIGHTS & TRANSPARENT FOOTER    */}
      {/* =================================================================== */}
      <div className="glass-surface rounded-2xl p-6 sm:p-7 border border-purple-500/25">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-[11px] font-medium text-[#D8B4FE] mb-1">
              Module 10 · Performance Highlights &amp; Model Integrity
            </p>
            <h3 className="text-lg font-display font-bold text-white">
              Synchronized Objective Breakdown &amp; Audit Links
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onSwitchToHistorical}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-400/40 hover:border-purple-300 bg-[#0D0920] text-xs font-semibold text-white cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#D8B4FE]" />
              <span>Inspect {storedRecordsCount} Stored Historical Records</span>
            </button>
            {onSelectConsultation && (
              <button
                type="button"
                onClick={() => onSelectConsultation('Meta Ads Management')}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full btn-neon-primary text-xs font-semibold text-white cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Plan Your Meta Ads Budget</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto mb-5">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Campaign Objective</th>
                <th className="py-2.5 px-4 font-medium">Budget Share</th>
                <th className="py-2.5 px-4 font-medium">Allocated Spend</th>
                <th className="py-2.5 px-4 font-medium">Projected Outcome</th>
                <th className="py-2.5 pl-4 font-medium">Derived Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {performance.objectives.map((obj) => (
                <tr key={obj.key} className="hover:bg-purple-500/[0.05]">
                  <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: obj.color }} />
                      {obj.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[#D8B4FE] tabular-nums">{obj.allocationPct}%</td>
                  <td className="py-3 px-4 font-mono text-white tabular-nums">
                    {formatIndianCurrencyCompact(obj.budget)}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-200 tabular-nums">
                    {obj.projectedResultFormatted} {obj.projectedResultUnit}
                  </td>
                  <td className="py-3 pl-4 font-mono text-emerald-300 tabular-nums">
                    {obj.costMetricFormatted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-[#090617] border border-white/10 flex items-start gap-3 text-xs text-slate-400 leading-relaxed">
          <Info className="w-4 h-4 text-[#C084FC] shrink-0 mt-0.5" />
          <p>{PROJECTION_DISCLOSURE_TEXT}</p>
        </div>
      </div>
    </div>
  );
}
