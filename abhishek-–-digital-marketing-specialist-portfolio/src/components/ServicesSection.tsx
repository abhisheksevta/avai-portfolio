import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, X } from 'lucide-react';
import { BRAND_ASSETS, ServiceOffering } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { TiltCard3D } from './Interactive3DPrimitives';

gsap.registerPlugin(ScrollTrigger);

function ServiceIcon3D({ slug }: { slug: string }) {
  switch (slug) {
    case 'meta-ads':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcMeta" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <path
            d="M10 29c0-6.5 4.2-13 8.8-13 3.4 0 5.6 2.8 7.5 6.4 1.8-3.6 4.1-6.4 7.5-6.4 4.6 0 8.2 6.5 8.2 13 0 4.6-2.5 7.5-6.1 7.5-3.3 0-5.8-2.4-8.8-7.4l-1.1-1.8-1.1 1.8c-3 5-5.5 7.4-8.8 7.4C12.5 36.5 10 33.6 10 29Z"
            fill="none"
            stroke="url(#svcMeta)"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'social-media-management':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcSmm" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path
            d="M12 22h7l15-9v22l-15-9h-7a3 3 0 0 1-3-3v-0a3 3 0 0 1 3-1Z"
            fill="url(#svcSmm)"
          />
          <path d="M16 26l3 10h4l-2-10" fill="#C084FC" />
        </svg>
      );
    case 'video-editing':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcVid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <rect x="8" y="11" width="32" height="26" rx="7" fill="url(#svcVid)" />
          <polygon points="21,18 32,24 21,30" fill="#FFFFFF" />
        </svg>
      );
    case 'graphic-designing':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcGfx" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <polygon points="24,8 40,17 24,26 8,17" fill="url(#svcGfx)" />
          <polyline
            points="8,24 24,33 40,24"
            fill="none"
            stroke="#C084FC"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="8,31 24,40 40,31"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'seo':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcSeo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <circle cx="21" cy="21" r="10" fill="none" stroke="url(#svcSeo)" strokeWidth="4" />
          <line
            x1="28.5"
            y1="28.5"
            x2="38"
            y2="38"
            stroke="#C084FC"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
          <defs>
            <linearGradient id="svcWeb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="32" height="28" rx="6" fill="url(#svcWeb)" />
          <polyline
            points="19,20 14,24 19,28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="29,20 34,24 29,28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="25.5" y1="18" x2="22.5" y2="30" stroke="#E9D5FF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ServicesSection({
  onEnquireService,
  onJumpToCategory,
  compact = false,
  onViewAllServices,
}: {
  onEnquireService: (serviceTitle: string) => void;
  onJumpToCategory: (category: string) => void;
  compact?: boolean;
  onViewAllServices?: () => void;
}) {
  const { services, performance } = usePortfolio();
  const [activeService, setActiveService] = useState<ServiceOffering | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.service-3d-card', {
        scrollTrigger: {
          trigger: '.services-grid-wrap',
          start: 'top 80%',
          once: true,
        },
        y: 34,
        rotateX: 14,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const mapServiceToCategory = (slug: string): string => {
    switch (slug) {
      case 'meta-ads':
        return 'Meta Ads';
      case 'social-media-management':
        return 'Social Media Management';
      case 'video-editing':
        return 'Instagram Reels';
      case 'graphic-designing':
        return 'Graphic Designs';
      case 'seo':
        return 'SEO Projects';
      case 'website-designing':
        return 'Website Projects';
      default:
        return 'All Projects';
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className={`section-glow-divider ${
        compact ? 'py-6 lg:py-7' : 'pt-8 pb-20 lg:pb-24'
      } bg-gradient-to-b from-[#060510]/92 via-[#0B081D]/92 to-[#060510]/92 relative z-10`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-3 ${
            compact ? 'mb-3.5' : 'mb-12'
          }`}
        >
          <div className="max-w-2xl">
            <p className={`text-[11px] sm:text-xs font-medium text-[#D8B4FE] ${compact ? 'mb-0.5' : 'mb-1.5'}`}>My Services</p>
            <h2
              className={`${
                compact ? 'text-xl sm:text-2xl lg:text-[28px] mb-1' : 'text-3xl sm:text-4xl lg:text-5xl mb-3'
              } font-display font-bold tracking-tight`}
            >
              <span className="text-white">End-to-End Digital </span>
              <span className="text-neon-gradient">Marketing Solutions</span>
            </h2>
            <p className={`${compact ? 'text-xs leading-snug' : 'text-xs sm:text-sm'} text-slate-300`}>
              Everything you need to build, market, and grow your brand online—select any service to inspect full deliverables or request a tailored proposal.
            </p>
          </div>
          {compact && onViewAllServices && (
            <button
              type="button"
              onClick={onViewAllServices}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-purple-400/35 hover:border-purple-300 bg-white/[0.03] hover:bg-purple-500/12 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Full Services &amp; Deliverables</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 3x2 Interactive 3D Tilt Glassmorphism Service Grid */}
        <div className={`services-grid-wrap grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${compact ? 'gap-3' : 'gap-6'}`}>
          {services.map((service) => (
            <TiltCard3D
              key={service.id}
              intensity={compact ? 5 : 8}
              className={`service-3d-card group glass-surface glass-surface-hover rounded-xl ${
                compact ? 'p-3.5' : 'p-7 rounded-2xl'
              }`}
            >
              <article className={`h-full flex flex-col justify-between ${compact ? 'items-start text-left' : 'items-center text-center'}`}>
                <div className={`w-full ${compact ? 'flex flex-col items-start' : 'flex flex-col items-center'}`}>
                  {compact ? (
                    <div className="flex items-center gap-2.5 mb-1.5 w-full">
                      <div className="neon-medallion neon-medallion-spin w-9 h-9 rounded-lg flex items-center justify-center shrink-0 [&_svg]:w-5 [&_svg]:h-5">
                        <ServiceIcon3D slug={service.slug} />
                      </div>
                      <h3 className="text-sm sm:text-[15px] font-display font-bold text-white leading-tight group-hover:text-[#F3E8FF] transition-colors">
                        {service.title}
                      </h3>
                    </div>
                  ) : (
                    <>
                      <div className="neon-medallion neon-medallion-spin w-16 h-16 mb-5 rounded-2xl flex items-center justify-center">
                        <ServiceIcon3D slug={service.slug} />
                      </div>

                      <h3 className="text-lg sm:text-xl mb-2 font-display font-bold text-white group-hover:text-[#F3E8FF] transition-colors">
                        {service.title}
                      </h3>
                    </>
                  )}
                  <p className={`${compact ? 'text-[11.5px] leading-snug mb-1.5' : 'text-xs sm:text-sm leading-relaxed mb-4'} text-slate-300`}>
                    {service.shortDescription}
                  </p>

                  {!compact ? (
                    <div className="w-full text-left border-t border-white/10 pt-4 mb-5 space-y-2">
                      <p className="text-[11px] font-semibold text-[#D8B4FE]">Key Included Deliverables</p>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {service.includedItems.slice(0, 4).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#A855F7] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-[10.5px] text-[#D8B4FE]/90 leading-snug mb-2">
                      {service.deliverables.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Interactive Bottom Action Row */}
                <div
                  className={`w-full ${
                    compact ? 'pt-2' : 'pt-3.5'
                  } border-t border-purple-500/20 flex items-center justify-between gap-3`}
                >
                  <button
                    type="button"
                    onClick={() => onEnquireService(service.title)}
                    className={`${compact ? 'text-[11px]' : 'text-xs'} font-semibold text-[#D8B4FE] hover:text-white transition-colors cursor-pointer active:scale-95`}
                  >
                    Enquire Now
                  </button>
                  <button
                    type="button"
                    aria-label={`Inspect full details for ${service.title}`}
                    onClick={() => setActiveService(service)}
                    className={`${
                      compact ? 'w-7 h-7' : 'w-9 h-9'
                    } rounded-full border border-purple-400/40 hover:border-purple-300 bg-purple-500/12 hover:bg-[#7C3AED] text-white flex items-center justify-center transition-all duration-150 hover:scale-110 active:scale-95 cursor-pointer`}
                  >
                    <ArrowRight className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                  </button>
                </div>
              </article>
            </TiltCard3D>
          ))}
        </div>

        {/* Subtle Direct Specialist Consultation Strip with Small Transparent Portrait Cutout */}
        {!compact && (
          <TiltCard3D
            intensity={3}
            className="mt-10 glass-surface rounded-2xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#7C3AED]/40 to-[#C084FC]/20 border border-purple-400/45 overflow-hidden flex items-end justify-center shrink-0">
                <img
                  src={BRAND_ASSETS.aboutPortraitPng}
                  alt="Abhishek — Digital Marketing Specialist"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top scale-105"
                />
              </div>
              <div>
                <p className="text-sm font-display font-semibold text-white">
                  Need a custom multi-service retainer?
                </p>
                <p className="text-xs text-slate-300">
                  Backed by {performance.formatted.experienceYears} years experience and {performance.formatted.clientsServed} clients served across Meta Ads, Social Media, Reels, Graphics, SEO &amp; Web Design.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEnquireService('Complete Digital Marketing Package')}
              className="px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request Custom Growth Plan
            </button>
          </TiltCard3D>
        )}
      </div>

      {/* Detailed Service Drawer / Modal */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveService(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[88vh] overflow-y-auto glass-surface rounded-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="neon-medallion w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                  <ServiceIcon3D slug={activeService.slug} />
                </div>
                <div>
                  <p className="text-xs font-mono text-[#D8B4FE] mb-0.5">
                    Service {activeService.number}
                  </p>
                  <h3
                    id="service-modal-title"
                    className="text-2xl font-display font-bold text-white"
                  >
                    {activeService.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setActiveService(null)}
                className="w-9 h-9 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
              {activeService.detailedDescription}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              <div>
                <h4 className="text-xs font-semibold text-[#D8B4FE] mb-3">
                  Services Included
                </h4>
                <ul className="space-y-2 text-sm text-slate-300">
                  {activeService.includedItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#A855F7] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold text-[#D8B4FE] mb-3">
                    Key Deliverables
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {activeService.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#A855F7] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#D8B4FE] mb-3">
                    Key Benefits
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {activeService.benefits.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-purple-500/20">
              <button
                type="button"
                onClick={() => {
                  const cat = mapServiceToCategory(activeService.slug);
                  setActiveService(null);
                  onJumpToCategory(cat);
                }}
                className="px-4 py-2.5 rounded-full border border-purple-400/35 hover:border-purple-300 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer active:scale-95"
              >
                View Related Samples
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeService.title;
                  setActiveService(null);
                  onEnquireService(title);
                }}
                className="px-6 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold cursor-pointer"
              >
                Enquire for {activeService.title}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
