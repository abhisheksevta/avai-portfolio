import React, { Component, useEffect, useState } from 'react';
import { ArrowUp, Menu, MessageCircle, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/services', label: 'Services' },
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/meta-ads', label: 'Meta Ads' },
  { path: '/process', label: 'Process' },
];

const MOBILE_EXTRA_LINKS = [
  { path: '/testimonials', label: 'Testimonials & FAQ' },
  { path: '/contact', label: 'Contact' },
];

export function Navbar({
  activeRoute = '/',
  onNavigate,
}: {
  activeRoute?: string;
  onNavigate: (path: string) => void;
}) {
  const { profile } = usePortfolio();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
      setScrolled(scrollTop > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeRoute]);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#060510]/94 border-b border-purple-500/25 shadow-[0_8px_32px_rgba(6,5,16,0.75)]'
          : 'bg-[#060510]/70 border-b border-purple-500/10'
      }`}
    >
      {/* Scroll progress indicator */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#E9D5FF] transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Approved A Monogram + Single-Line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7] rounded-md"
        >
          <img
            src={BRAND_ASSETS.logoGlowPng}
            alt="Abhishek Approved A Monogram"
            referrerPolicy="no-referrer"
            className="w-9 h-9 object-contain rounded-full"
          />
          <span>{profile.name}</span>
        </a>

        {/* Zone 2: Primary Multi-Page Navigation Links with Luminous Purple Underline */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeRoute === link.path;
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.path);
                }}
                className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#A855F7] to-[#D8B4FE] transition-opacity duration-200 ${
                    isActive ? 'opacity-100 shadow-[0_0_10px_#A855F7]' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Glowing Primary CTA Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/contact')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white btn-neon-primary rounded-full whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B4FE]"
          >
            Get in Touch
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-purple-500/30 text-slate-200 hover:text-white hover:border-purple-400/60"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#090717] border-b border-purple-500/25 px-4 py-4">
          <div className="flex flex-col gap-1">
            {[...NAV_LINKS, ...MOBILE_EXTRA_LINKS].map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNav(link.path)}
                className={`text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeRoute === link.path
                    ? 'bg-purple-500/20 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="mt-2 w-full py-3 px-4 rounded-full btn-neon-primary text-white text-sm font-semibold text-center"
            >
              Get in Touch
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function FloatingActions() {
  const { profile } = usePortfolio();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappDigits = profile.phone.replace(/\D/g, '');
  const waHref = `https://wa.me/${whatsappDigits.startsWith('91') ? whatsappDigits : `91${whatsappDigits}`}?text=${encodeURIComponent(
    'Hi Abhishek, I visited your portfolio and would like to discuss a digital marketing project.'
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-11 h-11 rounded-full bg-[#120E29] border border-purple-500/40 text-slate-200 hover:text-white hover:border-[#C084FC] flex items-center justify-center shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Abhishek on WhatsApp"
        className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-medium shadow-lg shadow-emerald-950/50 transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060510] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-surface rounded-2xl p-8 text-center">
            <img
              src={BRAND_ASSETS.logoGlowPng}
              alt="Abhishek Logo"
              className="w-14 h-14 mx-auto mb-4 object-contain"
            />
            <h2 className="text-xl font-display font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm text-slate-300 mb-6 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full btn-neon-primary text-white text-sm font-medium cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
