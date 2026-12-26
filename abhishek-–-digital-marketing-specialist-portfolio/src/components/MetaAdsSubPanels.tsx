import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Lock,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatINR } from '../data/metaAdsData';
import {
  clearImportedMetaAds,
  importMetaAdsInBatches,
  parseMetaAdsCsv,
  type BulkImportProgress,
  type StoredMetaCampaignRecord,
} from '../services/metaAdsApi';

export function getObjectiveColor(objective: string): string {
  switch (objective) {
    case 'Lead Generation':
      return '#A855F7';
    case 'Awareness':
      return '#7C3AED';
    case 'Traffic':
      return '#38BDF8';
    case 'Conversions':
      return '#F472B6';
    case 'App Installs':
      return '#34D399';
    case 'Messages':
      return '#FBBF24';
    case 'Video Views':
      return '#818CF8';
    default:
      return '#A855F7';
  }
}

export function getStoredDerivedCpm(row: StoredMetaCampaignRecord): number | null {
  if (!row.impressions || row.impressions <= 0) return null;
  return (row.amountSpent / row.impressions) * 1000;
}

// ============================================================================
// FULL CAMPAIGN REPORT MODAL
// ============================================================================
export function CampaignReportModal({
  campaign,
  onClose,
  onSelectConsultation,
}: {
  campaign: StoredMetaCampaignRecord;
  onClose: () => void;
  onSelectConsultation?: (serviceTitle?: string) => void;
}) {
  const cpm = getStoredDerivedCpm(campaign);
  const accentColor = getObjectiveColor(campaign.objective);
  const cpc =
    campaign.clicks !== null && campaign.clicks > 0
      ? campaign.amountSpent / campaign.clicks
      : null;
  const ctr =
    campaign.clicks !== null && campaign.impressions && campaign.impressions > 0
      ? (campaign.clicks / campaign.impressions) * 100
      : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-report-title"
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto glass-surface rounded-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D8B4FE] mb-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <span>{campaign.businessCategory}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span>{campaign.objective}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono">{campaign.launchDateLabel}</span>
            </div>
            <h3
              id="campaign-report-title"
              className="text-xl sm:text-2xl font-display font-bold text-white break-words"
            >
              {campaign.campaignName}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close campaign report"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-6">
          <div className="p-4 rounded-xl bg-white/[0.03] border border-purple-500/20">
            <p className="text-[11px] text-slate-400">{campaign.resultLabel}</p>
            <p className="text-2xl font-display font-bold text-white tabular-nums mt-0.5">
              {campaign.resultsCount.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-purple-500/20">
            <p className="text-[11px] text-slate-400">Cost Per Result</p>
            <p className="text-2xl font-display font-bold text-neon-gradient tabular-nums mt-0.5">
              {formatINR(campaign.costPerResult, 2)}
            </p>
            <p className="text-[10px] text-slate-400">{campaign.costPerResultUnit}</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-purple-500/20">
            <p className="text-[11px] text-slate-400">Total Amount Spent</p>
            <p className="text-2xl font-display font-bold text-white tabular-nums mt-0.5">
              {formatINR(campaign.amountSpent, 2)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">Campaign Reach</p>
            <p className="text-lg font-mono font-semibold text-white tabular-nums mt-0.5">
              {campaign.reach.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">Single-campaign export reach</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">Impressions / Views</p>
            <p className="text-lg font-mono font-semibold text-white tabular-nums mt-0.5">
              {campaign.impressions !== null
                ? campaign.impressions.toLocaleString('en-IN')
                : 'Not in export'}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {campaign.impressions !== null && campaign.impressions < campaign.reach
                ? 'Excluded from aggregate freq. (impr. < reach)'
                : campaign.impressions !== null
                ? 'Included in weighted CPM'
                : 'Excluded from CPM denominator'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">Frequency · Derived CPM</p>
            <p className="text-lg font-mono font-semibold text-white tabular-nums mt-0.5">
              {campaign.frequency.toFixed(2)}x · {cpm !== null ? formatINR(cpm, 2) : '—'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">Link Clicks</p>
            <p className="text-sm font-mono font-semibold text-white tabular-nums mt-0.5">
              {campaign.clicks !== null
                ? campaign.clicks.toLocaleString('en-IN')
                : 'Not in export'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">Avg CPC</p>
            <p className="text-sm font-mono font-semibold text-white tabular-nums mt-0.5">
              {cpc !== null ? formatINR(cpc, 2) : 'Not in export'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <p className="text-[11px] text-slate-400">CTR</p>
            <p className="text-sm font-mono font-semibold text-white tabular-nums mt-0.5">
              {ctr !== null ? `${ctr.toFixed(2)}%` : 'Not in export'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#090617] border border-purple-500/20 space-y-2.5 text-xs mb-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Budget Structure</span>
            <span className="text-white font-medium tabular-nums">
              {campaign.dailyBudget
                ? `${formatINR(campaign.dailyBudget, 0)} / day (${campaign.budgetType})`
                : campaign.budgetType}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Delivery Status</span>
            <span
              className={
                campaign.status === 'Active'
                  ? 'text-emerald-400 font-semibold'
                  : 'text-slate-200 font-medium'
              }
            >
              {campaign.status}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Attribution Setting</span>
            <span className="text-white font-medium">
              {campaign.attribution || 'Not specified in export'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Reporting Scope</span>
            <span className="font-mono text-slate-200">{campaign.reportingPeriod}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Metric Coverage</span>
            <span className="text-slate-200 text-right">
              Spend &amp; Results verified
              {campaign.impressions !== null ? ' · Impressions verified' : ' · Impressions absent'}
              {campaign.clicks !== null ? ' · Clicks verified' : ' · Clicks absent'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Source Record</span>
            <span className="font-mono text-[#D8B4FE]">
              {campaign.sourceType === 'csv_import'
                ? 'Admin CSV Import'
                : `Meta Ads Export · Page ${campaign.sourcePage}`}
            </span>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
            Performance Summary
          </p>
          <p className="text-sm text-slate-200 leading-relaxed">{campaign.strategicNote}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-white/15 hover:border-purple-400 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            Close Report
          </button>
          {onSelectConsultation && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectConsultation(`Meta Ads Campaign (${campaign.businessCategory})`);
              }}
              className="px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold cursor-pointer"
            >
              Request Similar Campaign Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN-ONLY BULK CSV IMPORT MODAL (SUPPORTS 100,000+ ROW EXPORTS IN BATCHES)
// ============================================================================
export function AdminMetaCsvImportModal({
  isAdmin,
  importedCount,
  onClose,
  onImported,
}: {
  isAdmin: boolean;
  importedCount: number;
  onClose: () => void;
  onImported: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [defaultCategory, setDefaultCategory] = useState('Immigration & Visa');
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedCount, setParsedCount] = useState<number>(0);
  const [parsedRows, setParsedRows] = useState<ReturnType<typeof parseMetaAdsCsv>>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<BulkImportProgress | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  const handleFileChange = async (file: File | null) => {
    setErrorMsg(null);
    setResultMsg(null);
    setProgress(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorMsg('Please upload a standard Meta Ads Manager .csv export file.');
      return;
    }
    try {
      const text = await file.text();
      const rows = parseMetaAdsCsv(text, defaultCategory);
      if (rows.length === 0) {
        setErrorMsg(
          'No valid campaign rows were detected. Ensure the CSV includes a "Campaign name" column.'
        );
        return;
      }
      setFileName(file.name);
      setParsedRows(rows);
      setParsedCount(rows.length);
    } catch {
      setErrorMsg('Unable to read the selected CSV file.');
    }
  };

  const handleUpload = async () => {
    if (!isAdmin || parsedRows.length === 0) return;
    setBusy(true);
    setErrorMsg(null);
    setResultMsg(null);
    try {
      const summary = await importMetaAdsInBatches(parsedRows, (p) => setProgress(p));
      setResultMsg(
        `Imported ${summary.inserted.toLocaleString('en-IN')} new verified campaigns (${summary.skippedDuplicates.toLocaleString('en-IN')} duplicates skipped). Total indexed records: ${summary.totalRecords.toLocaleString('en-IN')}.`
      );
      setParsedRows([]);
      setParsedCount(0);
      setFileName(null);
      onImported();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk import failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleClearImported = async () => {
    if (!isAdmin || busy) return;
    setBusy(true);
    setErrorMsg(null);
    setResultMsg(null);
    try {
      const res = await clearImportedMetaAds();
      setResultMsg(
        `Removed ${res.removed.toLocaleString('en-IN')} imported rows. Preserved all ${res.totalRecords} verified baseline portfolio campaigns.`
      );
      onImported();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to clear imported records.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="meta-csv-import-title"
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
      onClick={() => !busy && onClose()}
    >
      <div
        className="max-w-xl w-full max-h-[90vh] overflow-y-auto glass-surface rounded-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#D8B4FE] mb-1">
              Scalable Meta Ads CSV Ingestion Pipeline
            </p>
            <h3
              id="meta-csv-import-title"
              className="text-xl font-display font-bold text-white"
            >
              Import Verified Meta Ads CSV Export
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Close bulk import modal"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isAdmin ? (
          <div className="p-5 rounded-xl bg-[#090617] border border-purple-500/25 text-sm text-slate-300 space-y-2">
            <div className="flex items-center gap-2 text-[#D8B4FE] font-semibold">
              <Lock className="w-4 h-4" />
              <span>Verified Admin Sign-In Required</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Only the verified portfolio administrator can import or remove Meta Ads CSV exports. Sign in through the Admin Portal to upload real Meta Ads Manager exports directly into the indexed SQLite engine.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#090617] border border-purple-500/20 text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#C084FC]" />
                <span>Automatic Deduplication &amp; Click Metric Detection</span>
              </p>
              <p className="text-slate-400 leading-relaxed">
                Supports standard Meta Ads Manager CSV columns (Campaign name, Objective, Results, Cost per results, Amount spent, Reach, Impressions, Frequency, Link clicks, Starts/Ends). Duplicate campaign + reporting period combinations are automatically skipped.
              </p>
            </div>

            <div>
              <label
                htmlFor="csv-default-category"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Default Business Category (if CSV lacks a Category column)
              </label>
              <input
                id="csv-default-category"
                type="text"
                value={defaultCategory}
                onChange={(e) => setDefaultCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090617] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-xs text-white"
              />
            </div>

            <div className="border border-dashed border-purple-500/40 rounded-xl p-5 text-center bg-purple-500/[0.04]">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
              <FileSpreadsheet className="w-8 h-8 text-[#C084FC] mx-auto mb-2" />
              <p className="text-xs text-slate-200 font-medium mb-1">
                {fileName
                  ? `${fileName} — ${parsedCount.toLocaleString('en-IN')} rows ready`
                  : 'Select a real Meta Ads Manager CSV export (batched multi-account support)'}
              </p>
              <p className="text-[11px] text-slate-400 mb-3">
                Processed in 5,000-row transactions with live progress
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-400/50 hover:border-purple-300 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Choose CSV File</span>
              </button>
            </div>

            {progress && (
              <div className="p-3.5 rounded-xl bg-[#090617] border border-purple-500/25 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-slate-200 tabular-nums">
                  <span>Importing batches...</span>
                  <span>
                    {progress.processed.toLocaleString('en-IN')} /{' '}
                    {progress.total.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#A855F7] transition-all"
                    style={{
                      width: `${Math.round((progress.processed / Math.max(1, progress.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {resultMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{resultMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
              {importedCount > 0 ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleClearImported}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-rose-500/35 hover:border-rose-400 text-xs font-medium text-rose-300 hover:text-rose-200 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear {importedCount.toLocaleString('en-IN')} Imported</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Original stored baseline campaign records are always preserved
                </span>
              )}

              <button
                type="button"
                disabled={busy || parsedRows.length === 0}
                onClick={handleUpload}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {busy
                    ? 'Ingesting...'
                    : `Import ${parsedCount > 0 ? parsedCount.toLocaleString('en-IN') : ''} Rows`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
