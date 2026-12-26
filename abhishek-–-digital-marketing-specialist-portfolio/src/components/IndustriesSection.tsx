import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import {
  BRAND_ASSETS,
  INDUSTRIES_EXPERIENCE_STATEMENT,
  IndustryIconKey,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeMediaImage, TiltCard3D } from './Interactive3DPrimitives';

gsap.registerPlugin(ScrollTrigger);

export function IndustryIcon3D({ iconKey }: { iconKey: IndustryIconKey }) {
  switch (iconKey) {
    case 'vastu':
      // Architectural compass & directional harmony mandala
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indVastu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F3E8FF" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="4"
            fill="none"
            stroke="url(#indVastu)"
            strokeWidth="2.4"
          />
          <polygon
            points="24,6 30,18 42,24 30,30 24,42 18,30 6,24 18,18"
            fill="url(#indVastu)"
            fillOpacity="0.22"
            stroke="url(#indVastu)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="4" fill="#E9D5FF" />
        </svg>
      );
    case 'astrology':
      // Crescent moon & orbital celestial star
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indAstro" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#D8B4FE" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <circle
            cx="24"
            cy="24"
            r="16"
            fill="none"
            stroke="#A855F7"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeDasharray="3 3"
          />
          <path
            d="M27.5 11.5A12.5 12.5 0 1 0 36.5 31.2A10.2 10.2 0 1 1 27.5 11.5Z"
            fill="url(#indAstro)"
          />
          <path
            d="M34 11l1.4 3.6L39 16l-3.6 1.4L34 21l-1.4-3.6L29 16l3.6-1.4L34 11Z"
            fill="#F3E8FF"
          />
        </svg>
      );
    case 'immigration':
      // Global routes & flight arc
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indImmig" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <circle
            cx="23"
            cy="25"
            r="14"
            fill="url(#indImmig)"
            fillOpacity="0.18"
            stroke="url(#indImmig)"
            strokeWidth="2.4"
          />
          <ellipse
            cx="23"
            cy="25"
            rx="6.5"
            ry="14"
            fill="none"
            stroke="#C084FC"
            strokeWidth="2"
          />
          <line x1="9.5" y1="25" x2="36.5" y2="25" stroke="#C084FC" strokeWidth="2" />
          <path
            d="M31 11l9-3-3 9-2.2-2.6-4.8 4.6-1.8-1.8 4.6-4.8L31 11Z"
            fill="#F3E8FF"
          />
        </svg>
      );
    case 'education':
      // Academic cap & ascending knowledge ribbon
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indEdu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <polygon
            points="24,10 42,19 24,28 6,19"
            fill="url(#indEdu)"
            stroke="#F3E8FF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M13 23v9c0 3.2 4.9 6 11 6s11-2.8 11-6v-9"
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line x1="39" y1="21" x2="39" y2="33" stroke="#E9D5FF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="39" cy="34.5" r="2.2" fill="#E9D5FF" />
        </svg>
      );
    case 'wellness':
      // Radiant lotus petals for holistic healing
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indWell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path
            d="M24 10c4 5.5 6 11 6 16.5A6 6 0 0 1 18 26.5C18 21 20 15.5 24 10Z"
            fill="url(#indWell)"
          />
          <path
            d="M24 32c-5.5 0-11-3.4-14-9.5 5.2-1 10.2 1 14 5.5 3.8-4.5 8.8-6.5 14-5.5-3 6.1-8.5 9.5-14 9.5Z"
            fill="#A855F7"
            fillOpacity="0.65"
            stroke="#E9D5FF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 36c4.5 2.2 19.5 2.2 24 0"
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cafe':
      // Artisan cafe cup with rising steam waves
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indCafe" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="55%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <path
            d="M11 20h20v11a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8V20Z"
            fill="url(#indCafe)"
          />
          <path
            d="M31 22h3.5a4.5 4.5 0 0 1 0 9H31"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M17 15c0-2.5 2-2.5 2-5M24 15c0-2.5 2-2.5 2-5"
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line x1="9" y1="41" x2="34" y2="41" stroke="#C084FC" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'real_estate':
      // Modern architectural skyline towers
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indRealty" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <path
            d="M10 40V18l11-8v30H10Z"
            fill="url(#indRealty)"
          />
          <path
            d="M25 40V14l13 5v21H25Z"
            fill="#7C3AED"
            fillOpacity="0.65"
            stroke="#D8B4FE"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="14" y="22" width="3" height="3" rx="0.6" fill="#FFFFFF" />
          <rect x="14" y="28" width="3" height="3" rx="0.6" fill="#FFFFFF" />
          <rect x="29" y="21" width="3" height="3" rx="0.6" fill="#F3E8FF" />
          <rect x="29" y="27" width="3" height="3" rx="0.6" fill="#F3E8FF" />
          <line x1="7" y1="40" x2="41" y2="40" stroke="#E9D5FF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indBrief" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <rect x="8" y="16" width="32" height="22" rx="5" fill="url(#indBrief)" />
          <path d="M18 16v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3" fill="none" stroke="#D8B4FE" strokeWidth="2.4" />
          <line x1="8" y1="26" x2="40" y2="26" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <circle cx="24" cy="24" r="15" fill="#7C3AED" fillOpacity="0.25" stroke="#C084FC" strokeWidth="2.4" />
          <ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="#E9D5FF" strokeWidth="2" />
          <line x1="9" y1="24" x2="39" y2="24" stroke="#E9D5FF" strokeWidth="2" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indHeart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path
            d="M24 39S9 29.8 9 18.8A8.5 8.5 0 0 1 24 13.5a8.5 8.5 0 0 1 15 5.3C39 29.8 24 39 24 39Z"
            fill="url(#indHeart)"
          />
        </svg>
      );
    case 'building':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <rect x="12" y="10" width="24" height="30" rx="4" fill="#7C3AED" fillOpacity="0.5" stroke="#D8B4FE" strokeWidth="2.2" />
          <rect x="17" y="16" width="4" height="4" rx="1" fill="#F3E8FF" />
          <rect x="27" y="16" width="4" height="4" rx="1" fill="#F3E8FF" />
          <rect x="17" y="24" width="4" height="4" rx="1" fill="#F3E8FF" />
          <rect x="27" y="24" width="4" height="4" rx="1" fill="#F3E8FF" />
          <rect x="21" y="32" width="6" height="8" rx="1" fill="#C084FC" />
        </svg>
      );
    case 'other':
    default:
      // Interconnected 3D growth prisms for diverse professional services
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
          <defs>
            <linearGradient id="indOther" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <polygon points="24,8 38,16 38,32 24,40 10,32 10,16" fill="url(#indOther)" fillOpacity="0.28" stroke="url(#indOther)" strokeWidth="2.4" strokeLinejoin="round" />
          <polyline points="10,16 24,24 38,16" fill="none" stroke="#E9D5FF" strokeWidth="2" />
          <line x1="24" y1="24" x2="24" y2="40" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="24" cy="24" r="3.2" fill="#FFFFFF" />
        </svg>
      );
  }
}

export function IndustriesSection({
  onEnquireIndustry,
  compact = false,
}: {
  onEnquireIndustry: (industryName: string) => void;
  compact?: boolean;
}) {
  const { industries, performance } = usePortfolio();
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.industries-statement-banner', {
        scrollTrigger: {
          trigger: '.industries-statement-banner',
          start: 'top 85%',
          once: true,
        },
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.industry-3d-card', {
        scrollTrigger: {
          trigger: '.industries-grid-wrap',
          start: 'top 82%',
          once: true,
        },
        y: 36,
        rotateX: 12,
        opacity: 0,
        duration: 0.65,
        stagger: 0.075,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [industries.length]);

  return (
    <section
      ref={sectionRef}
      id="industries"
      className={`section-glow-divider relative ${
        compact ? 'py-6 lg:py-7' : 'py-20 lg:py-24'
      } bg-gradient-to-b from-[#060510]/94 via-[#0D0924]/92 to-[#060510]/94 overflow-hidden z-10`}
    >
      {/* Ambient Radial Lighting & Subtle Floating Luminous Bokeh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-[400px] h-[400px] rounded-full bg-[#7C3AED]/14 blur-[120px]" />
        <div className="absolute -bottom-24 right-1/5 w-[360px] h-[360px] rounded-full bg-[#A855F7]/12 blur-[120px]" />
        <div className="absolute top-[16%] left-[9%] w-32 h-32 rounded-full border border-purple-400/12 blur-[1px] opacity-60" />
        <div className="absolute bottom-[18%] right-[8%] w-44 h-44 rounded-full border border-purple-400/10 blur-[1px] opacity-50" />
        <div className="absolute top-[42%] right-[18%] w-20 h-20 rounded-full bg-[#C084FC]/10 blur-2xl" />
      </div>

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Section Heading & Subtitle */}
        <div className={compact ? 'text-center max-w-4xl mx-auto mb-3' : 'text-center max-w-3xl mx-auto mb-12'}>
          <p className={`text-[11px] sm:text-xs font-medium text-[#D8B4FE] ${compact ? 'mb-0.5' : 'mb-1.5'}`}>
            Cross-Industry Experience · {performance.formatted.clientsServed} Clients Served
          </p>
          <h2
            className={`${
              compact ? 'text-xl sm:text-2xl lg:text-[28px] mb-1' : 'text-3xl sm:text-4xl lg:text-5xl mb-3'
            } font-display font-bold tracking-tight leading-tight text-balance`}
          >
            <span className="text-white">Industries &amp; Business Categories </span>
            <span className="text-neon-gradient">I&apos;ve Worked With</span>
          </h2>
          <p className={`${compact ? 'text-xs leading-snug' : 'text-xs sm:text-sm leading-relaxed'} text-slate-300 max-w-3xl mx-auto`}>
            Helping businesses across different industries grow through strategic digital marketing, creative content, social media management and performance marketing.
          </p>
        </div>

        {/* Prominent Cross-Industry Experience Statement */}
        <div className={`industries-statement-banner ${compact ? 'mb-3.5' : 'mb-12'}`}>
          <TiltCard3D
            intensity={3}
            className={`glass-surface rounded-xl ${
              compact ? 'px-3.5 py-2.5' : 'p-6 sm:p-8 rounded-2xl'
            } border border-purple-400/30 shadow-[0_0_40px_rgba(124,58,237,0.12)]`}
          >
            <div className={`flex ${compact ? 'items-center gap-3' : 'flex-col md:flex-row items-start md:items-center gap-3.5 sm:gap-5'}`}>
              <div
                className={`${
                  compact ? 'w-8 h-8 rounded-lg p-1' : 'w-12 h-12 rounded-2xl p-2'
                } neon-medallion flex items-center justify-center shrink-0`}
              >
                <img
                  src={BRAND_ASSETS.logoGlowPng}
                  alt="Abhishek Brand Monogram"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className={compact ? 'min-w-0' : 'space-y-0.5'}>
                <p className={`${compact ? 'text-[10.5px]' : 'text-[11px]'} font-medium text-[#D8B4FE] leading-tight`}>
                  Tailored Marketing Across Diverse Markets
                </p>
                <p className={`${compact ? 'text-[11.5px] sm:text-xs leading-snug' : 'text-base sm:text-lg leading-relaxed'} font-display font-medium text-white`}>
                  &ldquo;{INDUSTRIES_EXPERIENCE_STATEMENT}&rdquo;
                </p>
              </div>
            </div>
          </TiltCard3D>
        </div>

        {/* 3D Animated Industry Categories Grid */}
        <div className={`industries-grid-wrap grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 ${compact ? 'gap-2.5' : 'gap-5'}`}>
          {industries.map((industry, index) => (
            <TiltCard3D
              key={industry.id}
              intensity={compact ? 5 : 8}
              className={`industry-3d-card group glass-surface glass-surface-hover rounded-xl ${compact ? 'p-3' : 'p-6 rounded-2xl'}`}
            >
              <article className="h-full flex flex-col justify-between">
                <div>
                  {compact ? (
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className="neon-medallion neon-medallion-spin w-9 h-9 rounded-lg flex items-center justify-center shrink-0 overflow-hidden [&_svg]:w-5 [&_svg]:h-5 transition-transform duration-200 group-hover:scale-105">
                        {industry.logoUrl?.trim() ? (
                          <SafeMediaImage
                            src={industry.logoUrl}
                            alt={`${industry.title} visual`}
                            fallbackTitle={industry.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <IndustryIcon3D iconKey={industry.iconKey} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                        <h3 className="text-[13px] font-display font-bold text-white leading-tight group-hover:text-[#F3E8FF] transition-colors">
                          {industry.title}
                        </h3>
                        <span className="font-mono text-[10px] tabular-nums text-[#D8B4FE]/75 shrink-0 pt-0.5">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3 mb-5">
                        <div className="neon-medallion neon-medallion-spin w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-105">
                          {industry.logoUrl?.trim() ? (
                            <SafeMediaImage
                              src={industry.logoUrl}
                              alt={`${industry.title} visual`}
                              fallbackTitle={industry.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <IndustryIcon3D iconKey={industry.iconKey} />
                          )}
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#D8B4FE]/75 pt-1">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="text-lg mb-2.5 font-display font-bold text-white leading-snug group-hover:text-[#F3E8FF] transition-colors">
                        {industry.title}
                      </h3>
                    </>
                  )}

                  <p
                    className={`${
                      compact ? 'text-[11px] leading-snug mb-2' : 'text-sm leading-relaxed mb-6'
                    } text-slate-300`}
                  >
                    {industry.description}
                  </p>
                </div>

                <div className={`${compact ? 'pt-1.5' : 'pt-4'} border-t border-purple-500/20 flex items-center justify-between gap-2`}>
                  <button
                    type="button"
                    onClick={() => onEnquireIndustry(`Digital Marketing for ${industry.title}`)}
                    className={`inline-flex items-center gap-1 ${compact ? 'text-[11px]' : 'text-xs gap-1.5'} font-semibold text-[#D8B4FE] group-hover:text-white transition-colors cursor-pointer active:scale-95 whitespace-nowrap`}
                  >
                    <span>Discuss Strategy</span>
                    <ArrowRight className={compact ? 'w-3 h-3 transition-transform duration-150 group-hover:translate-x-1' : 'w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1'} />
                  </button>
                </div>
              </article>
            </TiltCard3D>
          ))}
        </div>
      </div>
    </section>
  );
}
