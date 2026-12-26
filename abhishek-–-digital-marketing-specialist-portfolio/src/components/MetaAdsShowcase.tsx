import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  TrendingUp,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  META_ADS_INDUSTRY_CHART_DATA,
  VERIFIED_META_ADS_CAMPAIGNS,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeMediaImage, TiltCard3D } from './Interactive3DPrimitives';

gsap.registerPlugin(ScrollTrigger);

const INDUSTRIES = [
  'All Industries',
  'Immigration & Study Abroad',
  'Mobile App Install',
  'Course Purchase & Education',
  'Cafe & Hospitality',
] as const;

export function MetaAdsShowcase({
  onOpenLightbox,
}: {
  onOpenLightbox: (images: { url: string; title: string; subtitle?: string }[], index: number) => void;
}) {
  const { metaAdsCases } = usePortfolio();
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All Industries');
  const [expandedCaseId, setExpandedCaseId] = useState<string>(
    metaAdsCases[0]?.id || 'case-immigration-leads'
  );
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.meta-kpi-3d', {
        y: 28,
        opacity: 0,
        rotateX: 12,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.meta-kpi-grid',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.meta-shot-reveal', {
        y: 22,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.meta-shots-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const filteredCampaigns = useMemo(() => {
    if (selectedIndustry === 'All Industries') return VERIFIED_META_ADS_CAMPAIGNS;
    return VERIFIED_META_ADS_CAMPAIGNS.filter((row) => row.industry === selectedIndustry);
  }, [selectedIndustry]);

  const screenshotLightboxItems = useMemo(
    () =>
      BRAND_ASSETS.metaAdsScreenshots.map((shot) => ({
        url: shot.url,
        title: shot.title,
        subtitle: `Original Uploaded Meta Ads Portfolio PDF · Page ${shot.page}`,
      })),
    []
  );

  return (
    <section
      ref={sectionRef}
      id="meta-ads"
      className="section-glow-divider py-20 lg:py-28 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#D8B4FE] mb-2">
              Meta Ads Results &amp; Case Studies
            </p>
            <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-tight">
              <span className="text-white">Verified </span>
              <span className="text-neon-gradient">Meta Ads Performance</span>
            </h2>
          </div>
          <a
            href={BRAND_ASSETS.metaAdsPdf}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-purple-400/40 hover:border-purple-300 bg-purple-500/10 text-xs font-semibold text-white transition-colors whitespace-nowrap self-start md:self-auto"
          >
            <FileText className="w-4 h-4 text-[#D8B4FE]" />
            <span>Open Full Original PDF Report</span>
          </a>
        </div>

        {/* High-Level Verified 3D KPI Strip */}
        <div className="meta-kpi-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            {
              title: 'Immigration & Study Abroad',
              metric: '4,691+',
              sub: 'Meta Leads · Best CPL ₹33.52',
            },
            {
              title: 'Mobile App Promotion (33 Ad Sets)',
              metric: '6.07M',
              sub: 'Impressions · ₹7.92 Best CPI',
            },
            {
              title: 'Website Course Sales',
              metric: '188',
              sub: '₹199 Course Sales · ₹124.55 CPA',
            },
            {
              title: 'Cafe & Hospitality Traffic',
              metric: '4,872+',
              sub: 'IG Profile Visits · ₹0.92 Best Cost',
            },
          ].map((kpi) => (
            <div key={kpi.title} className="meta-kpi-3d">
              <TiltCard3D
                intensity={7}
                className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
              >
                <p className="text-xs text-slate-400 mb-2">{kpi.title}</p>
                <p className="text-3xl font-display font-bold text-white tabular-nums">
                  {kpi.metric}
                </p>
                <p className="text-xs font-mono text-[#D8B4FE] mt-2 tabular-nums">
                  {kpi.sub}
                </p>
              </TiltCard3D>
            </div>
          ))}
        </div>

        {/* 3D Analytics Dashboard + Original Screenshot Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          {/* Recharts Bar Visualization (Verified PDF Reach by Industry) */}
          <div className="lg:col-span-7 glass-surface rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-display font-semibold text-white">
                  Documented Campaign Reach by Industry (Millions)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Aggregated directly from the 5 uploaded Meta Ads Manager screenshots.
                </p>
              </div>
              <div className="neon-medallion w-9 h-9 rounded-xl flex items-center justify-center text-[#E9D5FF] shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={META_ADS_INDUSTRY_CHART_DATA}
                  margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(168,85,247,0.14)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="industry"
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    unit="M"
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(124, 58, 237, 0.14)' }}
                    contentStyle={{
                      backgroundColor: '#0A0C18',
                      borderColor: 'rgba(168, 85, 247, 0.4)',
                      borderRadius: '12px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => [`${value}M Reach`, 'Verified Reach']}
                  />
                  <Bar
                    dataKey="reachMillions"
                    fill="#A855F7"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Original Uploaded Ads Manager Screenshots Grid */}
          <div className="lg:col-span-5 glass-surface rounded-2xl p-6 flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-base font-display font-semibold text-white">
                Original Ads Manager Proof (5 Pages)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Click any uploaded screenshot below to inspect exact Meta Ads Manager columns in full-screen lightbox.
              </p>
            </div>

            <div className="meta-shots-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
              {BRAND_ASSETS.metaAdsScreenshots.map((shot, idx) => (
                <button
                  key={shot.page}
                  type="button"
                  onClick={() => onOpenLightbox(screenshotLightboxItems, idx)}
                  className={`meta-shot-reveal group relative rounded-xl overflow-hidden border border-purple-500/25 hover:border-[#C084FC] hover:shadow-[0_0_24px_rgba(168,85,247,0.3)] transition-all bg-white text-left cursor-pointer ${
                    idx === 4
                      ? 'col-span-2 sm:col-span-1 lg:col-span-2 aspect-[16/7]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  <SafeMediaImage
                    src={shot.url}
                    alt={shot.title}
                    fallbackTitle={shot.title}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex items-end justify-between p-2.5">
                    <span className="text-[11px] font-medium text-white truncate pr-2">
                      Page {shot.page}: {shot.title.split('—')[0].trim()}
                    </span>
                    <Eye className="w-3.5 h-3.5 text-[#D8B4FE] shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filterable Verified Campaign Ledger */}
        <div className="glass-surface rounded-2xl overflow-hidden mb-14">
          <div className="px-6 py-4 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-semibold text-white">
                Verified Meta Ads Campaign Breakdown
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Client identifiers anonymized for confidentiality · Exact figures from uploaded Meta Ads Manager exports.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 md:pb-0">
              {INDUSTRIES.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setSelectedIndustry(ind)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selectedIndustry === ind
                      ? 'btn-neon-primary text-white'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-3.5 px-5 font-medium">Campaign</th>
                  <th className="py-3.5 px-4 font-medium">Industry</th>
                  <th className="py-3.5 px-4 font-medium">Results</th>
                  <th className="py-3.5 px-4 font-medium text-right">Reach</th>
                  <th className="py-3.5 px-4 font-medium text-right">Cost / Result</th>
                  <th className="py-3.5 px-5 font-medium text-right">Amount Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs sm:text-sm">
                {filteredCampaigns.map((row) => (
                  <tr key={row.campaign} className="hover:bg-purple-500/[0.05] transition-colors">
                    <td className="py-3.5 px-5 font-medium text-white">{row.campaign}</td>
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">{row.industry}</td>
                    <td className="py-3.5 px-4 font-mono text-[#D8B4FE] tabular-nums whitespace-nowrap">
                      {row.results}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300 tabular-nums text-right whitespace-nowrap">
                      {row.reach.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-white tabular-nums text-right whitespace-nowrap">
                      {row.costPerResult}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-300 tabular-nums text-right whitespace-nowrap">
                      {row.amountSpent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Structured 6-Point Case Studies */}
        <div>
          <h3 className="text-2xl font-display font-bold text-white mb-6">
            Detailed Meta Ads Case Studies
          </h3>
          <div className="space-y-4">
            {metaAdsCases.map((cs, index) => {
              const isOpen = expandedCaseId === cs.id;
              return (
                <div
                  key={cs.id}
                  className="glass-surface glass-surface-hover rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedCaseId(isOpen ? '' : cs.id)}
                    className="w-full px-6 py-5 text-left flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-xs text-[#D8B4FE] mb-1">
                        Case Study 0{index + 1} · {cs.industry}
                      </p>
                      <h4 className="text-lg font-display font-semibold text-white">
                        {cs.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-left md:text-right">
                        <p className="text-lg font-mono font-semibold text-white tabular-nums">
                          {cs.primaryMetricValue}
                        </p>
                        <p className="text-xs text-slate-400">{cs.primaryMetricLabel}</p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-[#D8B4FE]" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 border-t border-white/10">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4 text-sm">
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            1. Client / Industry
                          </p>
                          <p className="text-slate-300 leading-relaxed">{cs.industry}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            2. Campaign Objective
                          </p>
                          <p className="text-slate-300 leading-relaxed">{cs.objective}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            3. Strategy
                          </p>
                          <p className="text-slate-300 leading-relaxed">{cs.strategy}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            4. Campaign Execution
                          </p>
                          <p className="text-slate-300 leading-relaxed">{cs.execution}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            5. Actual Results
                          </p>
                          <p className="text-white leading-relaxed">{cs.resultsSummary}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1.5">
                            6. Key Learnings
                          </p>
                          <p className="text-slate-300 leading-relaxed">{cs.keyLearnings}</p>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-300">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          {cs.costPerResult && <span>Cost/Result: {cs.costPerResult}</span>}
                          {cs.totalReach && <span>Reach: {cs.totalReach}</span>}
                          {cs.totalSpend && <span>Spend: {cs.totalSpend}</span>}
                        </div>
                        {cs.screenshotUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox(
                                [
                                  {
                                    url: cs.screenshotUrl!,
                                    title: cs.title,
                                    subtitle: cs.screenshotLabel || cs.industry,
                                  },
                                ],
                                0
                              )
                            }
                            className="inline-flex items-center gap-1.5 font-sans font-semibold text-[#D8B4FE] hover:text-white cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                            <span>View Ads Manager Screenshot</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
