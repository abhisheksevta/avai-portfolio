import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Save,
  Sliders,
} from 'lucide-react';
import {
  computePortfolioPerformance,
  formatIndianCurrencyCompact,
  PROJECTION_DISCLOSURE_TEXT,
  type PortfolioPerformanceConfig,
} from '../data/portfolioPerformanceConfig';
import { usePortfolio } from '../context/PortfolioContext';

export function AdminPerformanceConfigPanel({
  onNotice,
}: {
  onNotice: (msg: string) => void;
}) {
  const { performanceConfig, savePerformanceConfig, resetPerformanceConfig } = usePortfolio();
  const [draft, setDraft] = useState<PortfolioPerformanceConfig>(performanceConfig);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(performanceConfig);
  }, [performanceConfig]);

  const liveComputed = useMemo(() => computePortfolioPerformance(draft), [draft]);

  const updateNum = (field: keyof PortfolioPerformanceConfig, value: string) => {
    const num = Number(value);
    setDraft((prev) => ({
      ...prev,
      [field]: Number.isFinite(num) ? num : 0,
    }));
  };

  const updateAlloc = (
    field: keyof PortfolioPerformanceConfig['budgetAllocation'],
    value: string
  ) => {
    const num = Number(value);
    setDraft((prev) => ({
      ...prev,
      budgetAllocation: {
        ...prev.budgetAllocation,
        [field]: Number.isFinite(num) ? num : 0,
      },
    }));
  };

  const updateWeight = (index: 0 | 1 | 2 | 3, value: string) => {
    const num = Number(value);
    setDraft((prev) => {
      const next: [number, number, number, number] = [...prev.fourYearForecastWeights];
      next[index] = Number.isFinite(num) ? num : 0;
      return { ...prev, fourYearForecastWeights: next };
    });
  };

  const handleCplDirectChange = (value: string) => {
    const targetCpl = Number(value);
    if (!Number.isFinite(targetCpl) || targetCpl <= 0) return;
    const totalSpend =
      draft.clientsServed * draft.monthlyAdSpendPerClient * draft.activeMonthsAssumption;
    const leadSpend = (totalSpend * draft.budgetAllocation.leadGenerationPct) / 100;
    const nextLeads = Math.max(1, Math.round(leadSpend / targetCpl));
    setDraft((prev) => ({
      ...prev,
      projectedCPL: targetCpl,
      projectedLeads: nextLeads,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!liveComputed.isValid) {
      setErrorMsg(liveComputed.validationIssues[0]?.message || 'Please fix validation errors.');
      return;
    }
    setSaving(true);
    try {
      await savePerformanceConfig(draft);
      onNotice(
        'Centralized performance projection saved! All website stats, KPI cards, and charts have updated.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save performance model.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setErrorMsg(null);
    setSaving(true);
    try {
      const restored = await resetPerformanceConfig();
      setDraft(restored);
      onNotice('Restored default ₹4.80 Crore / 50+ Clients / 50,000+ Campaigns planning model.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reset performance model.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Columns: Editable Master Assumptions Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#C084FC]" />
              <span>Centralized Performance Projection Model</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Single source of truth powering the Homepage, About Me, Meta Ads Dashboard, and all synchronized charts.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 hover:border-purple-400 text-xs text-slate-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Group 1: Stated Experience & Investment Model */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-[#D8B4FE] uppercase tracking-wider">
            1. Stated Business Experience &amp; Investment Assumptions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Total Clients Served</label>
              <input
                type="number"
                min={1}
                value={draft.clientsServed}
                onChange={(e) => updateNum('clientsServed', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Stated Campaign Experience
              </label>
              <input
                type="number"
                min={1}
                value={draft.campaignExperience}
                onChange={(e) => updateNum('campaignExperience', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Experience (Years)</label>
              <input
                type="number"
                min={1}
                value={draft.experienceYears}
                onChange={(e) => updateNum('experienceYears', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Avg Monthly Ad Spend / Client (₹)
              </label>
              <input
                type="number"
                min={100}
                step={500}
                value={draft.monthlyAdSpendPerClient}
                onChange={(e) => updateNum('monthlyAdSpendPerClient', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Assumed Active Client Period (Months)
              </label>
              <input
                type="number"
                min={1}
                value={draft.activeMonthsAssumption}
                onChange={(e) => updateNum('activeMonthsAssumption', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Group 2: Budget Allocation Percentages */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#D8B4FE] uppercase tracking-wider">
              2. Advertising Budget Allocation (%)
            </h3>
            <span
              className={`text-xs font-mono tabular-nums ${
                Math.abs(liveComputed.allocationSumPct - 100) <= 0.01
                  ? 'text-emerald-400'
                  : 'text-rose-400 font-semibold'
              }`}
            >
              Total: {liveComputed.allocationSumPct.toFixed(1)}% / 100%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">Lead Gen %</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.budgetAllocation.leadGenerationPct}
                onChange={(e) => updateAlloc('leadGenerationPct', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">Awareness %</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.budgetAllocation.brandAwarenessPct}
                onChange={(e) => updateAlloc('brandAwarenessPct', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">Traffic %</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.budgetAllocation.trafficPct}
                onChange={(e) => updateAlloc('trafficPct', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">App Installs %</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.budgetAllocation.appInstallsPct}
                onChange={(e) => updateAlloc('appInstallsPct', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">Sales / Conv. %</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.budgetAllocation.salesConversionPct}
                onChange={(e) => updateAlloc('salesConversionPct', e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Group 3: Projected Results & Reach Assumptions */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <h3 className="text-xs font-semibold text-[#D8B4FE] uppercase tracking-wider">
            3. Projected Performance Benchmarks
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Projected Meta Leads</label>
              <input
                type="number"
                min={1}
                value={draft.projectedLeads}
                onChange={(e) => updateNum('projectedLeads', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Target Weighted CPL (₹) — auto-adjusts Leads
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={Math.round(liveComputed.leadGenerationCpl)}
                onChange={(e) => handleCplDirectChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-purple-500/35 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Projected Sales / Purchases
              </label>
              <input
                type="number"
                min={1}
                value={draft.projectedSales}
                onChange={(e) => updateNum('projectedSales', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Projected App Installs</label>
              <input
                type="number"
                min={1}
                value={draft.projectedAppInstalls}
                onChange={(e) => updateNum('projectedAppInstalls', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Projected Traffic Clicks</label>
              <input
                type="number"
                min={1}
                value={draft.projectedTrafficClicks}
                onChange={(e) => updateNum('projectedTrafficClicks', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Awareness CPM Assumption (₹)
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={draft.awarenessAssumedCpm}
                onChange={(e) => updateNum('awarenessAssumedCpm', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Projected Overall Blended Impressions
              </label>
              <input
                type="number"
                min={1000}
                step={1000000}
                value={draft.projectedImpressions}
                onChange={(e) => updateNum('projectedImpressions', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070812] border border-white/15 text-sm text-white tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Est. Reach Min</label>
                <input
                  type="number"
                  min={1000}
                  step={1000000}
                  value={draft.projectedCumulativeReachMin}
                  onChange={(e) => updateNum('projectedCumulativeReachMin', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Est. Reach Max</label>
                <input
                  type="number"
                  min={1000}
                  step={1000000}
                  value={draft.projectedCumulativeReachMax}
                  onChange={(e) => updateNum('projectedCumulativeReachMax', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#070812] border border-white/15 text-xs text-white tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Group 4: 4-Year Illustrative Forecast Pacing */}
        <div className="space-y-2.5 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#D8B4FE] uppercase tracking-wider">
              4. 4-Year Illustrative Forecast Distribution (%)
            </h3>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Sum: {draft.fourYearForecastWeights.reduce((a, b) => a + b, 0)}%
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {([0, 1, 2, 3] as const).map((idx) => (
              <div key={idx}>
                <label className="block text-[11px] text-slate-400 mb-1">Year {idx + 1} %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={draft.fourYearForecastWeights[idx]}
                  onChange={(e) => updateWeight(idx, e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#070812] border border-white/15 text-xs text-white tabular-nums"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 max-w-sm">
            Historical database campaign records (65+ rows) remain untouched and separate.
          </p>
          <button
            type="submit"
            disabled={saving || !liveComputed.isValid}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#9333EA] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Recalculate Site-Wide'}</span>
          </button>
        </div>
      </form>

      {/* Right 5 Columns: Live Derived Calculations Preview */}
      <div className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <h3 className="text-sm font-display font-semibold text-white">
            Live Auto-Calculated Output
          </h3>
          {liveComputed.isValid ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Validated
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-rose-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5" /> Check inputs
            </span>
          )}
        </div>

        {!liveComputed.isValid && (
          <ul className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1 text-xs text-rose-200">
            {liveComputed.validationIssues.map((iss) => (
              <li key={iss.field}>• {iss.message}</li>
            ))}
          </ul>
        )}

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white/[0.03] border border-purple-500/20">
            <p className="text-slate-400">Projected Total Spend</p>
            <p className="text-base font-display font-bold text-neon-gradient mt-0.5 tabular-nums">
              {liveComputed.formatted.totalSpendShort}
            </p>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
              {liveComputed.formatted.totalSpendFull}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.03] border border-purple-500/20">
            <p className="text-slate-400">Stated Experience</p>
            <p className="text-base font-display font-bold text-white mt-0.5 tabular-nums">
              {liveComputed.formatted.campaignExperience}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {liveComputed.formatted.clientsServed} Clients · {liveComputed.formatted.experienceYears} Yrs
            </p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <p className="font-semibold text-[#D8B4FE]">Derived Objective Breakdown</p>
          {liveComputed.objectives.map((obj) => (
            <div
              key={obj.key}
              className="p-3 rounded-xl bg-[#070812] border border-white/10 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-medium text-white truncate">
                  {obj.label} ({obj.allocationPct}%)
                </p>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {formatIndianCurrencyCompact(obj.budget)} → {obj.projectedResultFormatted}{' '}
                  {obj.projectedResultUnit.toLowerCase()}
                </p>
              </div>
              <span className="font-mono text-[#D8B4FE] shrink-0 tabular-nums">
                {obj.costMetricFormatted}
              </span>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-[#070812] border border-purple-500/25 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Overall Blended Impressions</span>
            <span className="font-mono text-white tabular-nums">
              {liveComputed.formatted.totalImpressionsShort}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Derived Blended CPM</span>
            <span className="font-mono text-[#D8B4FE] tabular-nums">
              {liveComputed.formatted.blendedCpm} (₹{liveComputed.blendedCostPerImpression.toFixed(2)}/impr)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Est. Cumulative Reach</span>
            <span className="font-mono text-white tabular-nums">
              {liveComputed.formatted.cumulativeReachRangeShort}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Implied Blended Frequency</span>
            <span className="font-mono text-slate-300 tabular-nums">
              {liveComputed.impliedFrequencyMin.toFixed(2)}x –{' '}
              {liveComputed.impliedFrequencyMax.toFixed(2)}x
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">{PROJECTION_DISCLOSURE_TEXT}</p>
      </div>
    </div>
  );
}
