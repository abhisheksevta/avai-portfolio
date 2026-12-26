import { useEffect, useState } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { PortfolioProvider } from './context/PortfolioContext';
import { AppErrorBoundary, FloatingActions, Navbar } from './components/NavbarAndChrome';
import { HeroAndAbout } from './components/HeroAndAbout';
import { IndustriesSection } from './components/IndustriesSection';
import { ServicesSection } from './components/ServicesSection';
import { ImageLightbox, PortfolioGallery } from './components/PortfolioGallery';
import { MetaAdsAnalyticsDashboard } from './components/MetaAdsAnalyticsDashboard';
import { SpecializedShowcases } from './components/SpecializedShowcases';
import { ProcessTestimonialsFaq } from './components/ProcessTestimonialsFaq';
import { ContactSection, SiteFooter } from './components/ContactAndFooter';
import { AdminDashboard } from './components/AdminDashboard';
import { Ambient3DBackground } from './components/Ambient3DBackground';
import { ReviewSubmissionModal } from './components/ReviewSubmissionModal';
import { BRAND_ASSETS, PortfolioCategory } from './data/portfolioData';

type RoutePath =
  | '/'
  | '/about'
  | '/services'
  | '/portfolio'
  | '/meta-ads'
  | '/process'
  | '/testimonials'
  | '/contact'
  | '/admin'
  | '/not-found';

const PAGE_LABELS: Record<Exclude<RoutePath, '/' | '/admin' | '/not-found'>, string> = {
  '/about': 'About & Experience',
  '/services': 'Services & Deliverables',
  '/portfolio': 'Complete Portfolio Archive',
  '/meta-ads': 'Meta Ads Analytics Dashboard',
  '/process': 'Working Process',
  '/testimonials': 'Testimonials & FAQ',
  '/contact': 'Contact & Free Consultation',
};

function resolveRoutePath(): RoutePath {
  const raw = window.location.pathname.replace(/\/+$/, '') || '/';
  if (raw === '/' || raw === '/index.html' || raw === '/home') return '/';
  if (
    raw === '/about' ||
    raw === '/services' ||
    raw === '/portfolio' ||
    raw === '/meta-ads' ||
    raw === '/process' ||
    raw === '/testimonials' ||
    raw === '/contact' ||
    raw === '/admin'
  ) {
    return raw;
  }
  return '/not-found';
}

function SubPageBreadcrumb({
  label,
  onNavigate,
}: {
  label: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="pt-20 pb-2 bg-[#060510]/90 relative z-10">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#C084FC]" />
            <span>Home</span>
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-[#D8B4FE] font-medium">{label}</span>
        </nav>
      </div>
    </div>
  );
}

function PortfolioAppContent() {
  const [route, setRoute] = useState<RoutePath>(resolveRoutePath);
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('All Projects');
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [lightboxImages, setLightboxImages] = useState<
    { url: string; title: string; subtitle?: string }[]
  >([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setRoute(resolveRoutePath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextPath: string) => {
    const normalized = (nextPath.replace(/\/+$/, '') || '/') as RoutePath;
    setRoute(normalized);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnquireService = (serviceTitle?: string) => {
    if (serviceTitle) setPreselectedService(serviceTitle);
    navigateTo('/contact');
    setTimeout(() => {
      const el = document.getElementById('contact-form');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleJumpToCategory = (category: string) => {
    if (category === 'Meta Ads') {
      navigateTo('/meta-ads');
      return;
    }
    setSelectedCategory(category as PortfolioCategory);
    navigateTo('/portfolio');
  };

  const handleOpenLightbox = (
    images: { url: string; title: string; subtitle?: string }[],
    index: number
  ) => {
    setLightboxImages(images);
    setLightboxIndex(index);
  };

  if (route === '/admin') {
    return <AdminDashboard onClose={() => navigateTo('/')} />;
  }

  if (route === '/not-found') {
    return (
      <div className="min-h-screen bg-[#060510] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-surface rounded-2xl p-8 text-center">
          <img
            src={BRAND_ASSETS.logoGlowPng}
            alt="Abhishek A Monogram"
            className="w-16 h-16 mx-auto mb-5 object-contain"
          />
          <p className="font-mono text-xs text-[#D8B4FE] mb-2">Error 404</p>
          <h1 className="text-2xl font-display font-bold mb-2">Page Not Found</h1>
          <p className="text-sm text-slate-400 mb-6">
            The page you requested does not exist. Return to Abhishek&apos;s digital marketing portfolio homepage.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="px-5 py-2.5 rounded-full btn-neon-primary text-white text-sm font-semibold cursor-pointer"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060510] text-white relative">
      <Ambient3DBackground />
      <Navbar activeRoute={route} onNavigate={navigateTo} />

      <main className="relative z-10">
        {route !== '/' && (
          <SubPageBreadcrumb label={PAGE_LABELS[route]} onNavigate={navigateTo} />
        )}

        {/* =============================================================== */}
        {/* OPTIMIZED COMPACT HOMEPAGE (10 Compact Sections, ~50% Shorter)  */}
        {/* =============================================================== */}
        {route === '/' && (
          <>
            {/* Sections 1 & 2: Hero + Combined About Me & Verified Experience */}
            <HeroAndAbout
              mode="compact"
              onSelectConsultation={handleEnquireService}
              onNavigate={navigateTo}
              onOpenReviewModal={() => setReviewModalOpen(true)}
            />

            {/* Section 3: Industries & Business Categories (Compact 4x2 Grid) */}
            <IndustriesSection
              compact
              onEnquireIndustry={handleEnquireService}
            />

            {/* Section 4: Services Overview (Compact 3x2 Grid + Link to /services) */}
            <ServicesSection
              compact
              onEnquireService={handleEnquireService}
              onJumpToCategory={handleJumpToCategory}
              onViewAllServices={() => navigateTo('/services')}
            />

            {/* Section 5: Featured Portfolio (Compact Real-Media Showcase + Link to /portfolio) */}
            <PortfolioGallery
              compact
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onOpenLightbox={handleOpenLightbox}
              onViewAllPortfolio={() => navigateTo('/portfolio')}
              onOpenMetaAds={() => navigateTo('/meta-ads')}
            />

            {/* Section 6: Meta Ads Performance Overview (Interactive Dashboard Preview + Link to /meta-ads) */}
            <MetaAdsAnalyticsDashboard
              mode="preview"
              onNavigateToFull={() => navigateTo('/meta-ads')}
              onSelectConsultation={handleEnquireService}
            />

            {/* Sections 7, 8 & 9: Compact Working Process, Combined Testimonials + Why Choose Me, Compact FAQ + Final CTA */}
            <ProcessTestimonialsFaq
              view="compact_home"
              onNavigate={navigateTo}
              onSelectConsultation={handleEnquireService}
              onOpenReviewModal={() => setReviewModalOpen(true)}
            />
          </>
        )}

        {/* =============================================================== */}
        {/* DEDICATED FULL SUB-PAGES (100% Complete Content Preserved)      */}
        {/* =============================================================== */}
        {route === '/about' && (
          <>
            <HeroAndAbout
              mode="full"
              onSelectConsultation={handleEnquireService}
              onNavigate={navigateTo}
            />
            <IndustriesSection onEnquireIndustry={handleEnquireService} />
          </>
        )}

        {route === '/services' && (
          <ServicesSection
            onEnquireService={handleEnquireService}
            onJumpToCategory={handleJumpToCategory}
          />
        )}

        {route === '/portfolio' && (
          <>
            <PortfolioGallery
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              onOpenLightbox={handleOpenLightbox}
              onOpenMetaAds={() => navigateTo('/meta-ads')}
            />
            <SpecializedShowcases
              onSelectConsultation={handleEnquireService}
              onOpenLightbox={handleOpenLightbox}
            />
          </>
        )}

        {route === '/meta-ads' && (
          <MetaAdsAnalyticsDashboard
            mode="full"
            onSelectConsultation={handleEnquireService}
          />
        )}

        {route === '/process' && (
          <ProcessTestimonialsFaq
            view="process_page"
            onNavigate={navigateTo}
            onSelectConsultation={handleEnquireService}
          />
        )}

        {route === '/testimonials' && (
          <ProcessTestimonialsFaq
            view="testimonials_page"
            onNavigate={navigateTo}
            onSelectConsultation={handleEnquireService}
            onOpenReviewModal={() => setReviewModalOpen(true)}
          />
        )}

        {route === '/contact' && (
          <ContactSection
            preselectedService={preselectedService}
            onOpenReviewModal={() => setReviewModalOpen(true)}
          />
        )}

        {/* Section 10: Shared Compact Footer across Homepage & All Pages */}
        <SiteFooter
          onNavigate={navigateTo}
          onOpenAdmin={() => navigateTo('/admin')}
          onOpenReviewModal={() => setReviewModalOpen(true)}
        />
      </main>

      <FloatingActions />

      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />

      <ReviewSubmissionModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <PortfolioProvider>
        <PortfolioAppContent />
      </PortfolioProvider>
    </AppErrorBoundary>
  );
}
