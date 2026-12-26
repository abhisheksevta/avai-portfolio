import { Fragment, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Layers,
  Lightbulb,
  MessageCircle,
  MessageSquareHeart,
  Target,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  FAQ_ITEMS,
  WHY_CHOOSE_ME_POINTS,
  WORKING_PROCESS_STEPS,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { TiltCard3D } from './Interactive3DPrimitives';
import { ClientReviewsCarousel } from './ClientReviewsCarousel';

const PROCESS_ICONS = [Target, Lightbulb, Layers, BarChart3];

export function ProcessTestimonialsFaq({
  view = 'compact_home',
  onNavigate,
  onSelectConsultation,
  onOpenReviewModal,
}: {
  view?: 'compact_home' | 'process_page' | 'testimonials_page';
  onNavigate?: (path: string) => void;
  onSelectConsultation?: (serviceTitle?: string) => void;
  onOpenReviewModal?: () => void;
}) {
  const { testimonials, profile } = usePortfolio();
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const whatsappDigits = profile.phone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${
    whatsappDigits.startsWith('91') ? whatsappDigits : `91${whatsappDigits}`
  }?text=${encodeURIComponent(
    'Hi Abhishek, I visited your portfolio and would like to book a free digital marketing consultation.'
  )}`;

  // ============================================================================
  // COMPACT HOMEPAGE MODE (Sections 7, 8, 9)
  // ============================================================================
  if (view === 'compact_home') {
    return (
      <>
        {/* ================================================================= */}
        {/* SECTION 7: COMPACT 4-STEP WORKING PROCESS                         */}
        {/* ================================================================= */}
        <section
          id="process"
          className="section-glow-divider py-6 lg:py-7 bg-[#060510]"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 mb-3.5">
              <div className="max-w-2xl">
                <p className="text-[11px] sm:text-xs font-medium text-[#D8B4FE] mb-0.5">Workflow</p>
                <h2 className="text-xl sm:text-2xl lg:text-[28px] font-display font-bold tracking-tight mb-0.5">
                  <span className="text-white">My Working </span>
                  <span className="text-neon-gradient">Process</span>
                </h2>
                <p className="text-xs text-slate-300 leading-snug">
                  A transparent 4-step workflow from goal discovery to ongoing campaign optimization.
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('/process')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8B4FE] hover:text-white cursor-pointer whitespace-nowrap self-start md:self-auto"
                >
                  <span>Explore Detailed Process</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-2.5">
              {WORKING_PROCESS_STEPS.map((item, idx) => {
                const Icon = PROCESS_ICONS[idx] || Target;
                return (
                  <Fragment key={item.step}>
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="flex-1"
                    >
                      <TiltCard3D
                        intensity={4}
                        className="glass-surface glass-surface-hover rounded-xl p-3 h-full group"
                      >
                        <div className="flex flex-col h-full text-left">
                          <div className="flex items-center gap-2.5 mb-1.5">
                            <div className="neon-medallion neon-medallion-spin w-9 h-9 rounded-full flex items-center justify-center text-[#E9D5FF] shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-[13px] font-display font-bold text-white leading-tight">
                                {idx + 1}. {item.title}
                              </h3>
                              <p className="text-[10.5px] font-medium text-[#D8B4FE] leading-tight">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </TiltCard3D>
                    </motion.div>

                    {idx < WORKING_PROCESS_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:flex items-center justify-center text-[#A855F7]/70 shrink-0"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 8: CLIENT REVIEWS CAROUSEL + WHY CHOOSE ME                */}
        {/* ================================================================= */}
        <section
          id="testimonials"
          className="section-glow-divider py-6 lg:py-7 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510] overflow-x-hidden"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-5">
            {/* Full-Width 3 / 2 / 1 Responsive Client Reviews Horizontal Carousel */}
            <ClientReviewsCarousel
              testimonials={testimonials}
              ownerName={profile.name}
              headingAs="h2"
              compact
              onOpenReviewModal={onOpenReviewModal}
              footerAction={
                onNavigate ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/testimonials')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8B4FE] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <span>View Reviews &amp; All FAQs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
            />

            {/* Why Choose Me — Balanced Ultra-Compact 3x2 Advantage Grid */}
            <div className="pt-5 border-t border-purple-500/15 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight">
                  <span className="text-white">Why </span>
                  <span className="text-neon-gradient">Choose Me</span>
                </h2>
                <p className="text-[11px] font-medium text-[#D8B4FE]">
                  Key Advantages
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {WHY_CHOOSE_ME_POINTS.map((point) => (
                  <div
                    key={point.number}
                    className="glass-surface glass-surface-hover rounded-xl p-3"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C084FC] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <h3 className="text-[13px] font-display font-semibold text-white leading-tight mb-0.5">
                          {point.title}
                        </h3>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 9: ALL 6 FAQS VISIBLE + SLEEK HORIZONTAL FINAL CTA        */}
        {/* ================================================================= */}
        <section id="faq" className="section-glow-divider py-6 lg:py-7 bg-[#060510]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-4">
            {/* Full-Width Compact 3x2 FAQ Grid — 100% of Questions & Answers Visible with Zero Extra Clicks */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight">
                  <span className="text-white">Frequently Asked </span>
                  <span className="text-neon-gradient">Questions</span>
                </h2>
                <p className="text-[11px] font-medium text-[#D8B4FE]">
                  Quick Answers · {FAQ_ITEMS.length} FAQs
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FAQ_ITEMS.map((item, idx) => (
                  <article
                    key={item.question}
                    className="glass-surface glass-surface-hover rounded-xl p-3 flex flex-col gap-1"
                  >
                    <h3 className="text-xs sm:text-[12.5px] font-display font-semibold text-white leading-snug flex items-start gap-2">
                      <span className="font-mono text-[10px] text-[#C084FC] shrink-0 pt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item.question}</span>
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-snug pl-5">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Sleek Horizontal Final Consultation CTA Banner */}
            <TiltCard3D
              intensity={3}
              className="rounded-2xl p-4 sm:p-5 relative overflow-hidden bg-gradient-to-r from-[#140E31] via-[#0B081D] to-[#231048] border border-purple-400/30 shadow-[0_16px_50px_rgba(124,58,237,0.2)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#A855F7]/25 blur-[60px]"
              />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#090617] border border-purple-400/40 overflow-hidden flex items-end justify-center shrink-0">
                    <img
                      src={BRAND_ASSETS.ctaPortraitPng}
                      alt="Abhishek — Digital Marketing Specialist"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-medium text-[#D8B4FE]">
                      Direct Consultation
                    </p>
                    <h3 className="text-base sm:text-lg font-display font-bold text-white leading-tight">
                      Let&apos;s Grow Your Business
                    </h3>
                    <p className="text-xs text-slate-300 leading-snug max-w-xl mt-0.5">
                      Ready to lower ad acquisition costs, sharpen your brand creatives, and scale qualified leads? Book a free consultation or message {profile.name} directly.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectConsultation
                        ? onSelectConsultation()
                        : onNavigate?.('/contact')
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 rounded-full btn-neon-primary text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Book a Free Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-purple-400/35 hover:border-purple-300 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Chat Directly on WhatsApp</span>
                  </a>
                  {onOpenReviewModal && (
                    <button
                      type="button"
                      onClick={onOpenReviewModal}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-[#7C3AED]/20 border border-purple-400/25 hover:border-purple-300 text-xs font-semibold text-[#E9D5FF] hover:text-white cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <MessageSquareHeart className="w-3.5 h-3.5 text-[#C084FC]" />
                      <span>Share Your Experience · Write a Review</span>
                    </button>
                  )}
                </div>
              </div>
            </TiltCard3D>
          </div>
        </section>
      </>
    );
  }

  // ============================================================================
  // DEDICATED /process PAGE
  // ============================================================================
  if (view === 'process_page') {
    return (
      <>
        <section
          id="process"
          className="pt-8 pb-20 lg:pb-24 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-sm font-medium text-[#D8B4FE] mb-2">How We Work Together</p>
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight mb-3">
                <span className="text-white">My Working </span>
                <span className="text-neon-gradient">Process</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300">
                A simple, transparent, and results-driven workflow from discovery to sustained growth.
              </p>
            </div>

            <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
              {WORKING_PROCESS_STEPS.map((item, idx) => {
                const Icon = PROCESS_ICONS[idx] || Target;
                return (
                  <Fragment key={item.step}>
                    <motion.div
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      className="flex-1"
                    >
                      <TiltCard3D
                        intensity={7}
                        className="glass-surface glass-surface-hover rounded-2xl p-6 text-center h-full group"
                      >
                        <div className="flex flex-col items-center h-full">
                          <div className="neon-medallion neon-medallion-spin w-16 h-16 rounded-full flex items-center justify-center text-[#E9D5FF] mb-5">
                            <Icon className="w-7 h-7" />
                          </div>
                          <h2 className="text-base font-display font-bold text-white mb-1">
                            {idx + 1}. {item.title}
                          </h2>
                          <p className="text-xs font-medium text-[#D8B4FE] mb-3">
                            {item.subtitle}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </TiltCard3D>
                    </motion.div>

                    {idx < WORKING_PROCESS_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:flex items-center justify-center text-[#A855F7]/80 shrink-0"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="why-choose-me"
          className="section-glow-divider py-16 lg:py-24 bg-[#060510]"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight mb-3">
                <span className="text-white">Why </span>
                <span className="text-neon-gradient">Choose Me</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Built for business owners who value transparent communication, creative craft, and measurable ROI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {WHY_CHOOSE_ME_POINTS.map((point) => (
                <TiltCard3D
                  key={point.number}
                  intensity={6}
                  className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
                >
                  <p className="font-mono text-xs text-[#D8B4FE] mb-3">{point.number}</p>
                  <h3 className="text-lg font-display font-semibold text-white mb-2.5">
                    {point.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {point.description}
                  </p>
                </TiltCard3D>
              ))}
            </div>
          </div>
        </section>
      </>
    );
  }

  // ============================================================================
  // DEDICATED /testimonials PAGE (Client Reviews Carousel + Why Choose Me + FAQs)
  // ============================================================================
  return (
    <>
      <section
        id="testimonials"
        className="pt-8 pb-20 bg-[#060510] overflow-x-hidden"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <ClientReviewsCarousel
            testimonials={testimonials}
            ownerName={profile.name}
            headingAs="h1"
            onOpenReviewModal={onOpenReviewModal}
          />
        </div>
      </section>

      <section
        id="why-choose-me"
        className="section-glow-divider py-16 lg:py-20 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight mb-3">
              <span className="text-white">Why </span>
              <span className="text-neon-gradient">Choose Me</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Built for business owners who value transparent communication, creative craft, and measurable ROI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_ME_POINTS.map((point) => (
              <TiltCard3D
                key={point.number}
                intensity={6}
                className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
              >
                <p className="font-mono text-xs text-[#D8B4FE] mb-3">{point.number}</p>
                <h3 className="text-lg font-display font-semibold text-white mb-2.5">
                  {point.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {point.description}
                </p>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section-glow-divider py-16 lg:py-20 bg-[#060510]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight mb-3">
              <span className="text-white">Frequently Asked </span>
              <span className="text-neon-gradient">Questions</span>
            </h2>
            <p className="text-sm text-slate-400">
              Clear answers on workflow, reporting, pricing models, and international collaboration.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.question}
                  className="glass-surface glass-surface-hover rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-base font-display font-semibold text-white group-hover:text-[#D8B4FE] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#C084FC] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-4">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
