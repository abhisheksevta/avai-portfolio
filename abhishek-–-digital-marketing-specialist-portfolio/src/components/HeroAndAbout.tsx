import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Compass,
  GraduationCap,
  MapPin,
  MessageSquareHeart,
  Rocket,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  CAREER_TIMELINE,
  EDUCATION_HISTORY,
  EXPERIENCE_MATRIX,
  EXPERIENCE_PROGRESS_BARS,
  SKILLS_GROUPS,
  TOOLS_GROUPS,
  buildPortfolioHighlightMetrics,
} from '../data/portfolioData';
import { PROJECTION_DISCLOSURE_TEXT } from '../data/portfolioPerformanceConfig';
import { usePortfolio } from '../context/PortfolioContext';
import { HeroScene3D } from './HeroScene3D';
import { TiltCard3D } from './Interactive3DPrimitives';

gsap.registerPlugin(ScrollTrigger);

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [display, setDisplay] = useState(target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 950;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export function HeroAndAbout({
  onSelectConsultation,
  mode = 'compact',
  onNavigate,
  onOpenReviewModal,
}: {
  onSelectConsultation: (serviceTitle?: string) => void;
  mode?: 'compact' | 'full';
  onNavigate?: (path: string) => void;
  onOpenReviewModal?: () => void;
}) {
  const { profile, performance } = usePortfolio();
  const highlightMetrics = buildPortfolioHighlightMetrics(performance);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [aboutTilt, setAboutTilt] = useState({ x: 0, y: 0 });
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isFullAbout = mode === 'full';

  const isLegacyPhotoUrl = (url?: string) =>
    !url ||
    url.includes('abhishek_hero_portrait_') ||
    url.includes('abhishek_about_portrait_') ||
    url.includes('abhishek-hero-cutout') ||
    url.includes('abhishek-about-cutout') ||
    url.includes('WhatsApp_Image_2026');

  const heroImage = !isLegacyPhotoUrl(profile.profilePhotoUrl)
    ? profile.profilePhotoUrl
    : BRAND_ASSETS.heroPortraitPng;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      if (!isFullAbout) {
        gsap.from('.hero-stagger', {
          y: 26,
          opacity: 0,
          rotateX: 12,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.hero-portrait-entrance', {
          scale: 0.9,
          y: 34,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'opacity',
        });

        gsap.from('.hero-float-tile', {
          scale: 0.72,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          delay: 0.25,
          ease: 'back.out(1.6)',
          clearProps: 'opacity,scale',
        });
      }

      gsap.from('.about-portrait-stage', {
        scrollTrigger: {
          trigger: '#about',
          start: 'top 78%',
          once: true,
        },
        scale: 0.88,
        y: 36,
        rotateY: -12,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      if (isFullAbout) {
        gsap.from('.timeline-node', {
          scrollTrigger: {
            trigger: '.career-timeline-wrap',
            start: 'top 82%',
            once: true,
          },
          x: -24,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });

        gsap.fromTo(
          '.skill-bar-fill',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.skill-bars-wrap',
              start: 'top 84%',
              once: true,
            },
          }
        );

        gsap.from('.metric-3d-card', {
          scrollTrigger: {
            trigger: '#experience',
            start: 'top 80%',
            once: true,
          },
          y: 28,
          rotateX: 14,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [isFullAbout]);

  const scrollToSection = (id: string, fallbackRoute?: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (fallbackRoute && onNavigate) {
      onNavigate(fallbackRoute);
    }
  };

  return (
    <div ref={rootRef}>
      {/* =================================================================== */}
      {/* SECTION 1: HERO SECTION — 3D TRANSPARENT CUTOUT + WEBGL STAGE       */}
      {/* =================================================================== */}
      {!isFullAbout && (
      <section
        id="hero"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
          setTilt({ x: nx, y: ny });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative pt-[72px] pb-5 lg:pt-[76px] lg:pb-6 overflow-hidden bg-gradient-to-b from-[#060510]/90 via-[#0B081D]/90 to-[#060510]/90"
      >
        {/* Ambient cosmic violet radial glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[8%] w-[460px] h-[460px] rounded-full bg-[#7C3AED]/24 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -left-32 w-[360px] h-[360px] rounded-full bg-[#9333EA]/14 blur-[120px]"
        />

        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
            {/* Left Column: Signature Two-Tone Headline, Dual 3D CTAs, Client Review CTA & Verified Metrics */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="hero-stagger flex items-center gap-2 mb-2">
                <img
                  src={BRAND_ASSETS.logoGlowPng}
                  alt="Abhishek Approved A Monogram"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain rounded-full border border-purple-400/35 bg-[#0A081A]"
                />
                <span className="text-[11px] sm:text-xs font-medium text-[#D8B4FE]">
                  {profile.title} · {profile.location}
                </span>
              </div>

              <h1 className="hero-stagger text-[clamp(2rem,3.6vw,3.15rem)] font-display font-bold leading-[1.03] tracking-tight mb-2">
                <span className="block text-white">I Help Brands</span>
                <span className="block text-neon-gradient">Grow Online.</span>
              </h1>

              <p className="hero-stagger text-xs sm:text-sm leading-snug text-slate-300 max-w-2xl mb-3.5">
                {profile.intro}
              </p>

              {/* Primary + Secondary + Client Review CTAs */}
              <div className="hero-stagger flex flex-wrap items-center gap-2 mb-3.5">
                <button
                  type="button"
                  onClick={() => onSelectConsultation()}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full btn-neon-primary text-white text-xs sm:text-[13px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Get a Free Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('portfolio')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-purple-400/35 hover:border-purple-300/75 bg-white/[0.03] hover:bg-purple-500/12 text-white text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <span>View My Work</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenReviewModal) {
                      onOpenReviewModal();
                    } else {
                      scrollToSection('testimonials', '/testimonials');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#120D28]/90 hover:bg-[#1C143E] border border-[#A855F7]/50 hover:border-[#D8B4FE] text-[#E9D5FF] hover:text-white text-xs sm:text-[13px] font-semibold shadow-[0_0_16px_rgba(168,85,247,0.28)] hover:shadow-[0_0_24px_rgba(168,85,247,0.52)] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#C084FC]" />
                  <span>Write a Client Review</span>
                </button>
              </div>

              {/* Compact 3-Metric Experience Proof Row directly under CTAs (Centralized Config) */}
              <div className="hero-stagger pt-2.5 border-t border-purple-500/20 grid grid-cols-3 gap-3 sm:gap-5 max-w-lg">
                <div>
                  <p className="text-lg sm:text-xl font-display font-bold text-white tabular-nums leading-tight">
                    {performance.formatted.experienceYears}
                  </p>
                  <p className="text-[11px] text-slate-400">Years Experience</p>
                </div>
                <div className="border-l border-purple-500/20 pl-3 sm:pl-4">
                  <p className="text-lg sm:text-xl font-display font-bold text-white tabular-nums leading-tight">
                    {performance.formatted.clientsServed}
                  </p>
                  <p className="text-[11px] text-slate-400">Clients Served</p>
                </div>
                <div className="border-l border-purple-500/20 pl-3 sm:pl-4">
                  <p className="text-lg sm:text-xl font-display font-bold text-white tabular-nums leading-tight">
                    {performance.formatted.campaignExperience}
                  </p>
                  <p className="text-[11px] text-slate-400">Stated Campaign Exp.</p>
                </div>
              </div>
            </div>

            {/* Right Column: Live 3D WebGL Scene + Genuine Transparent PNG Portrait Cutout + Floating Marketing Icons */}
            <div className="lg:col-span-5 relative flex items-center justify-center min-h-[255px] sm:min-h-[305px]">
              {/* Live Three.js 3D Glowing Orbital Rings, Holographic Analytics HUD & Extruded Growth Arrow */}
              <div className="absolute inset-0 z-0">
                <HeroScene3D />
              </div>

              {/* Soft radial violet studio rim halo behind transparent PNG cutout */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[210px] h-[210px] sm:w-[255px] sm:h-[255px] rounded-full bg-gradient-to-tr from-[#7C3AED]/34 via-[#A855F7]/24 to-transparent blur-[48px] z-0"
              />

              {/* Abhishek's Genuine Background-Removed Transparent PNG Cutout with 3D Depth Parallax */}
              <div
                className="hero-portrait-entrance relative z-10 w-[180px] sm:w-[220px] aspect-[3/4] flex items-end justify-center transition-transform duration-150 ease-out"
                style={{
                  transform: `perspective(1100px) rotateY(${tilt.x * 0.55}deg) rotateX(${tilt.y * 0.55}deg) translateZ(20px)`,
                }}
              >
                <img
                  src={heroImage}
                  alt="Abhishek — Digital Marketing Specialist Portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain object-bottom portrait-rim-3d select-none pointer-events-none [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)]"
                />
              </div>

              {/* Floating 3D Glassmorphic Marketing Icons Orbiting Portrait (Every icon is interactive!) */}
              <button
                type="button"
                aria-label="Jump to Meta Ads Analytics"
                onClick={() => scrollToSection('meta-ads', '/meta-ads')}
                style={{
                  transform: `translate3d(${tilt.x * -0.45}px, ${tilt.y * -0.45}px, 30px)`,
                }}
                className="hero-float-tile hero-icon-tile animate-float-slow absolute top-3 left-2 sm:left-4 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
              >
                <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
                  <defs>
                    <linearGradient id="metaGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="55%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M11 29c0-6.5 4.2-13 8.8-13 3.4 0 5.6 2.8 7.5 6.4 1.8-3.6 4.1-6.4 7.5-6.4 4.6 0 8.2 6.5 8.2 13 0 4.6-2.5 7.5-6.1 7.5-3.3 0-5.8-2.4-8.8-7.4l-1.1-1.8-1.1 1.8c-3 5-5.5 7.4-8.8 7.4C13.5 36.5 11 33.6 11 29Z"
                    fill="none"
                    stroke="url(#metaGrad)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Jump to Video Editing & Reels"
                onClick={() => scrollToSection('portfolio', '/portfolio')}
                style={{
                  transform: `translate3d(${tilt.x * -0.6}px, ${tilt.y * -0.35}px, 24px)`,
                }}
                className="hero-float-tile hero-icon-tile animate-float-alt absolute top-[46%] left-1 sm:left-2 z-20 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
              >
                <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
                  <rect x="6" y="12" width="36" height="24" rx="7" fill="#EF4444" />
                  <polygon points="21,18 32,24 21,30" fill="#FFFFFF" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Jump to Portfolio Projects"
                onClick={() => scrollToSection('portfolio', '/portfolio')}
                style={{
                  transform: `translate3d(${tilt.x * 0.55}px, ${tilt.y * -0.5}px, 32px)`,
                }}
                className="hero-float-tile hero-icon-tile animate-float-alt absolute top-4 right-2 sm:right-4 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
              >
                <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
                  <defs>
                    <linearGradient id="igGrad" x1="0" y1="1" x2="1" y2="0">
                      <stop offset="0%" stopColor="#F59E0B" />
                      <stop offset="50%" stopColor="#EC4899" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <rect x="9" y="9" width="30" height="30" rx="8.5" fill="url(#igGrad)" />
                  <circle cx="24" cy="24" r="7" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
                  <circle cx="32.5" cy="15.5" r="2" fill="#FFFFFF" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Jump to Services"
                onClick={() => scrollToSection('services', '/services')}
                style={{
                  transform: `translate3d(${tilt.x * 0.65}px, ${tilt.y * 0.3}px, 26px)`,
                }}
                className="hero-float-tile hero-icon-tile animate-float-slow absolute top-[45%] right-1 sm:right-2 z-20 w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
              >
                <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
                  <path
                    d="M14 34L24 12L34 34"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="14" cy="34" r="4" fill="#34D399" />
                  <path
                    d="M24 12L34 34"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Jump to Meta Ads Analytics Dashboard"
                onClick={() => scrollToSection('meta-ads', '/meta-ads')}
                style={{
                  transform: `translate3d(${tilt.x * 0.45}px, ${tilt.y * 0.5}px, 28px)`,
                }}
                className="hero-float-tile hero-icon-tile animate-float-alt absolute bottom-3 right-3 sm:right-6 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95"
              >
                <BarChart3 className="w-5 h-5 text-[#C084FC]" />
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* =================================================================== */}
      {/* SECTION 2: ABOUT ME + EXPERIENCE SUMMARY (Compact on Home / Full on /about) */}
      {/* =================================================================== */}
      <section
        id="about"
        className={`section-glow-divider ${
          isFullAbout ? 'pt-8 pb-20 lg:pb-24' : 'py-6 lg:py-7'
        } bg-gradient-to-b from-[#060510]/92 via-[#090717]/92 to-[#060510]/92 relative z-10`}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 items-center ${
              isFullAbout ? 'gap-8 lg:gap-12 mb-16' : 'gap-4 lg:gap-6 mb-4'
            }`}
          >
            <div className={`${isFullAbout ? 'lg:col-span-7 space-y-5' : 'lg:col-span-8 space-y-2.5'}`}>
              <div>
                <h2
                  className={`${
                    isFullAbout
                      ? 'text-3xl sm:text-4xl lg:text-5xl mb-3.5'
                      : 'text-xl sm:text-2xl lg:text-[28px] mb-1.5'
                  } font-display font-bold tracking-tight`}
                >
                  <span className="text-white">About Me </span>
                  <span className="text-neon-gradient">&amp; Experience</span>
                </h2>
                <p
                  className={`${
                    isFullAbout ? 'text-base sm:text-lg mb-3.5 leading-relaxed' : 'text-xs sm:text-[13px] mb-1.5 leading-snug'
                  } text-slate-200`}
                >
                  Hi, I&apos;m <strong className="text-white">{profile.name}</strong> — a Digital Marketing Specialist with {performance.formatted.experienceYears} years of experience, {performance.formatted.clientsServed} clients served, and {performance.formatted.campaignExperience} stated campaign experience across Meta Ads, lead generation, social media management, video editing, graphic designing, SEO, and website designing.
                </p>
                <p
                  className={`${
                    isFullAbout ? 'text-sm sm:text-base leading-relaxed' : 'text-[11.5px] sm:text-xs leading-snug'
                  } text-slate-300`}
                >
                  {profile.aboutBio}
                </p>
              </div>

              {/* Signature 3 Circular 3D Glow Medallions: Strategy · Execution · Growth */}
              <div
                className={
                  isFullAbout
                    ? 'grid grid-cols-3 gap-4 sm:gap-5 pt-2 max-w-md'
                    : 'grid grid-cols-3 gap-2.5 sm:gap-4 pt-0.5 max-w-xl'
                }
              >
                {[
                  { label: 'Strategy', sub: 'Audience & Funnel', icon: Compass },
                  { label: 'Execution', sub: 'Ads & Creatives', icon: Zap },
                  { label: 'Growth', sub: 'Measurable ROI', icon: Rocket },
                ].map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.label}
                      className={`group flex ${
                        isFullAbout ? 'flex-col items-center text-center' : 'flex-row items-center gap-2 text-left'
                      }`}
                    >
                      <div
                        className={`neon-medallion neon-medallion-spin shrink-0 ${
                          isFullAbout ? 'w-13 h-13 sm:w-15 sm:h-15 mb-2.5' : 'w-9 h-9'
                        } rounded-full flex items-center justify-center text-[#E9D5FF]`}
                      >
                        <Icon className={isFullAbout ? 'w-5 h-5 sm:w-6 sm:h-6' : 'w-4 h-4'} />
                      </div>
                      <div className="min-w-0">
                        <p className={`${isFullAbout ? 'text-xs sm:text-sm' : 'text-xs'} font-display font-semibold text-white leading-tight`}>
                          {pillar.label}
                        </p>
                        <p className="text-[10.5px] text-slate-400 leading-tight">{pillar.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Verified quick details + Compact CTA to /about */}
              <div
                className={`${
                  isFullAbout ? 'pt-4' : 'pt-2'
                } border-t border-purple-500/20 flex flex-wrap items-center justify-between gap-2.5`}
              >
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] sm:text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#C084FC]" /> {profile.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-[#C084FC]" /> Freelance &amp; Agency Experience
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-[#C084FC]" /> 2 Yrs Company Manager
                  </span>
                </div>

                {!isFullAbout && onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/about')}
                    className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#D8B4FE] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <span>Full Career Timeline, Education &amp; Skills</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Transparent PNG Portrait Cutout inside Live Rotating 3D Purple Ring Halo */}
            <div
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setAboutTilt({
                  x: ((e.clientX - r.left) / r.width - 0.5) * 16,
                  y: ((e.clientY - r.top) / r.height - 0.5) * -12,
                });
              }}
              onPointerLeave={() => setAboutTilt({ x: 0, y: 0 })}
              className={`about-portrait-stage ${isFullAbout ? 'lg:col-span-5' : 'lg:col-span-4'} flex flex-col items-center justify-center`}
            >
              <div
                className={`relative ${
                  isFullAbout ? 'w-[300px] sm:w-[380px]' : 'w-[155px] sm:w-[190px]'
                } aspect-square flex items-center justify-center transition-transform duration-200 ease-out`}
                style={{
                  transform: `perspective(1000px) rotateY(${aboutTilt.x}deg) rotateX(${aboutTilt.y}deg)`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="animate-orbit-spin absolute inset-2.5 rounded-full border-2 border-[#A855F7]/70 shadow-[0_0_45px_rgba(147,51,234,0.58),inset_0_0_38px_rgba(168,85,247,0.32)]"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(124,58,237,0.28) 0%, rgba(16,10,36,0.12) 62%, transparent 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="animate-orbit-reverse absolute inset-0 rounded-full border border-dashed border-[#D8B4FE]/35"
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${isFullAbout ? 'w-52 h-52' : 'w-36 h-36'} rounded-full bg-[#9333EA]/35 blur-[42px]`}
                />
                <img
                  src={BRAND_ASSETS.aboutPortraitPng}
                  alt="Abhishek — Digital Marketing Specialist Portrait"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-[82%] h-[94%] object-contain object-bottom portrait-rim-3d select-none pointer-events-none [mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)]"
                />
              </div>
            </div>
          </div>

          {/* Compact Homepage Experience & Projected Overview Strip (Centralized Config, Full Detail Visible) */}
          {!isFullAbout && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {highlightMetrics.map((metric) => (
                  <TiltCard3D
                    key={metric.label}
                    intensity={5}
                    className="glass-surface glass-surface-hover rounded-xl p-2 sm:p-2.5 text-center"
                  >
                    <p className="text-[9.5px] font-medium uppercase tracking-wider text-[#D8B4FE]/80">
                      {metric.badge}
                    </p>
                    <p className="text-lg sm:text-xl font-display font-bold text-neon-gradient tracking-tight tabular-nums leading-tight mt-0.5">
                      {metric.badge === 'Projected' && metric.displayValue.includes('₹') ? (
                        metric.displayValue
                      ) : (
                        <AnimatedCounter target={metric.value} suffix={metric.suffix} />
                      )}
                    </p>
                    <p className="text-[11px] font-semibold text-white leading-tight mt-0.5">{metric.label}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">
                      {metric.detail}
                    </p>
                  </TiltCard3D>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 text-center max-w-5xl mx-auto leading-tight">
                {PROJECTION_DISCLOSURE_TEXT}
              </p>
            </div>
          )}

          {/* Full /about Page Details: Career Timeline, Progress Bars, Education, Tools & Skills */}
          {isFullAbout && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
                <TiltCard3D intensity={4} className="lg:col-span-6 glass-surface rounded-2xl p-6 sm:p-7">
                  <h3 className="text-base font-display font-semibold text-white mb-5">
                    Career Journey Timeline (2022 – Present)
                  </h3>
                  <div className="career-timeline-wrap relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#C084FC] before:via-[#7C3AED] before:to-purple-950">
                    {CAREER_TIMELINE.map((item) => (
                      <div key={item.year} className="timeline-node relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-1.5 w-3 h-3 rounded-full bg-[#A855F7] border-2 border-[#060510] shadow-[0_0_12px_#A855F7]"
                        />
                        <p className="text-xs font-mono text-[#D8B4FE] mb-0.5">{item.year}</p>
                        <p className="text-sm font-display font-semibold text-white mb-1">{item.title}</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </TiltCard3D>

                <TiltCard3D intensity={4} className="lg:col-span-6 glass-surface rounded-2xl p-6 sm:p-7">
                  <h3 className="text-base font-display font-semibold text-white mb-5">
                    Core Discipline Experience Depth
                  </h3>
                  <div className="skill-bars-wrap space-y-4">
                    {EXPERIENCE_PROGRESS_BARS.map((bar) => (
                      <div key={bar.label}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-200">{bar.label}</span>
                          <span className="font-mono text-[#D8B4FE] tabular-nums">{bar.tenure}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="skill-bar-fill h-full rounded-full origin-left bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#E9D5FF] shadow-[0_0_14px_rgba(168,85,247,0.7)]"
                            style={{ width: `${bar.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </TiltCard3D>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-6">
                  <TiltCard3D intensity={5} className="glass-surface glass-surface-hover rounded-2xl p-6">
                    <div className="flex items-center gap-2.5 mb-4">
                      <GraduationCap className="w-5 h-5 text-[#C084FC]" />
                      <h3 className="text-base font-display font-semibold text-white">
                        Educational Qualifications
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {EDUCATION_HISTORY.map((edu) => (
                        <div
                          key={edu.degree}
                          className="flex items-center justify-between gap-4 py-2 border-b border-white/10 last:border-b-0 text-sm"
                        >
                          <span className="text-slate-200 font-medium">{edu.degree}</span>
                          <span className="text-xs text-[#D8B4FE] shrink-0">{edu.level}</span>
                        </div>
                      ))}
                    </div>
                  </TiltCard3D>

                  <TiltCard3D intensity={5} className="glass-surface glass-surface-hover rounded-2xl p-6">
                    <h3 className="text-base font-display font-semibold text-white mb-4">
                      Tools &amp; Software Stack
                    </h3>
                    <div className="space-y-3">
                      {TOOLS_GROUPS.map((t) => (
                        <div key={t.group} className="pb-2.5 border-b border-white/10 last:border-b-0">
                          <p className="text-xs font-semibold text-[#D8B4FE] mb-1">{t.group}</p>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {t.tools.join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </TiltCard3D>
                </div>

                <div className="lg:col-span-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {SKILLS_GROUPS.map((group) => (
                      <TiltCard3D
                        key={group.category}
                        intensity={6}
                        className="glass-surface glass-surface-hover rounded-2xl p-6"
                      >
                        <h4 className="text-sm font-display font-semibold text-[#D8B4FE] mb-3">
                          {group.category}
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-300">
                          {group.items.map((skill) => (
                            <li key={skill} className="leading-snug flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#A855F7] shrink-0"
                              />
                              <span>{skill}</span>
                            </li>
                          ))}
                        </ul>
                      </TiltCard3D>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* FULL EXPERIENCE & PERFORMANCE OVERVIEW TABLE (Dedicated /about Page) */}
      {/* =================================================================== */}
      {isFullAbout && (
        <section
          id="experience"
          className="section-glow-divider py-16 lg:py-20 bg-[#060510]/92 relative z-10"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight mb-3">
                <span className="text-white">Experience &amp; </span>
                <span className="text-neon-gradient">Performance Overview</span>
              </h2>
              <p className="text-sm text-slate-400">
                Stated professional experience milestones paired with centralized planning projections — kept strictly distinct from stored historical campaign records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              {highlightMetrics.map((metric) => (
                <TiltCard3D
                  key={metric.label}
                  intensity={8}
                  className="metric-3d-card glass-surface glass-surface-hover rounded-2xl p-6 flex flex-col justify-between text-center"
                >
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#D8B4FE]/85 mb-2">
                      {metric.badge}
                    </p>
                    <p className="text-3xl sm:text-4xl font-display font-bold text-neon-gradient tracking-tight tabular-nums">
                      {metric.badge === 'Projected' && metric.displayValue.includes('₹') ? (
                        metric.displayValue
                      ) : (
                        <AnimatedCounter target={metric.value} suffix={metric.suffix} />
                      )}
                    </p>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-white">{metric.label}</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{metric.detail}</p>
                  </div>
                </TiltCard3D>
              ))}
            </div>

            {/* Key Experience & Specialization Highlights */}
            <div className="glass-surface rounded-2xl p-5 sm:p-6 mb-10 border border-purple-500/20">
              <p className="text-xs font-semibold text-[#D8B4FE] mb-3">
                Core Experience &amp; Multi-Discipline Capabilities
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-200">
                {[
                  `${performance.formatted.experienceYears} Years of Digital Marketing Experience`,
                  `${performance.formatted.clientsServed} Clients Served Across Industries`,
                  `${performance.formatted.campaignExperience} Stated Campaign Experience`,
                  'Multi-Industry Performance Marketing',
                  'Meta Ads & Lead Generation Strategy',
                  'Social Media Management & Growth',
                  'Video Editing, Reels & Graphic Designing',
                  'SEO & Conversion-Focused Website Design',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 py-2 px-3 rounded-xl bg-white/[0.025] border border-white/10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-surface rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-purple-500/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Award className="w-5 h-5 text-[#C084FC]" />
                  <h3 className="text-base font-display font-semibold text-white">
                    Professional Experience Breakdown (2022 – Present)
                  </h3>
                </div>
                <span className="text-xs text-[#D8B4FE] font-mono hidden sm:inline">
                  6 Core Areas
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-slate-400">
                      <th className="py-3.5 px-6 font-medium">Professional Area</th>
                      <th className="py-3.5 px-6 font-medium">Experience</th>
                      <th className="py-3.5 px-6 font-medium">Timeline / Role</th>
                      <th className="py-3.5 px-6 font-medium">Core Focus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {EXPERIENCE_MATRIX.map((row) => (
                      <tr key={row.area} className="hover:bg-purple-500/[0.06] transition-colors">
                        <td className="py-4 px-6 font-medium text-white whitespace-nowrap">
                          {row.area}
                        </td>
                        <td className="py-4 px-6 font-mono text-[#D8B4FE] tabular-nums whitespace-nowrap">
                          {row.duration}
                        </td>
                        <td className="py-4 px-6 text-slate-300 whitespace-nowrap">
                          {row.startYear}
                        </td>
                        <td className="py-4 px-6 text-slate-400">{row.focus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex items-start justify-center gap-2 text-xs text-slate-400 max-w-4xl mx-auto text-center">
              <TrendingUp className="w-4 h-4 text-[#A855F7] shrink-0 mt-0.5" />
              <span>{PROJECTION_DISCLOSURE_TEXT}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
