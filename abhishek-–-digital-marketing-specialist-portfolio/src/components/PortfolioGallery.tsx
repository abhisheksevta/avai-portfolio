import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Film,
  Globe,
  Instagram,
  LayoutGrid,
  Maximize2,
  Rows3,
  Search,
  X,
} from 'lucide-react';
import {
  PortfolioCategory,
  PortfolioProjectItem,
  getInstagramEmbedUrl,
  getInstagramHandle,
  getYouTubeEmbedUrl,
  resolveDirectMediaUrl,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import {
  NativeVideoPlayer,
  SafeMediaImage,
} from './Interactive3DPrimitives';

const CATEGORIES: PortfolioCategory[] = [
  'All Projects',
  'Meta Ads',
  'Graphic Designs',
  'Carousel Designs',
  'Instagram Reels',
  'Video Editing',
  'AI Video',
  'Social Media Management',
  'Website Projects',
  'SEO Projects',
];

function getPortfolioSlidesPerView(width: number): number {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

function PortfolioProjectCard({
  item,
  imageItems,
  onOpenLightbox,
  onOpenDetail,
  compact = false,
}: {
  item: PortfolioProjectItem;
  imageItems: { url: string; title: string; subtitle?: string }[];
  onOpenLightbox: (images: { url: string; title: string; subtitle?: string }[], index: number) => void;
  onOpenDetail: (item: PortfolioProjectItem) => void;
  compact?: boolean;
}) {
  const igEmbedUrl =
    item.mediaType === 'instagram_embed' ? getInstagramEmbedUrl(item.url) : null;
  const ytEmbedUrl =
    item.mediaType === 'youtube_video' ? getYouTubeEmbedUrl(item.url) : null;
  const igHandle =
    item.mediaType === 'social_profile' ? getInstagramHandle(item.url) : null;
  const sourceLink = item.externalUrl || item.url;

  const openLightboxForItem = () => {
    const resolved = resolveDirectMediaUrl(item.thumbnailUrl || item.url, 'image');
    const imgIdx = imageItems.findIndex((img) => img.url === resolved);
    onOpenLightbox(imageItems, Math.max(0, imgIdx));
  };

  return (
    <article className="h-full flex flex-col justify-between rounded-xl overflow-hidden bg-gradient-to-b from-[#130E2C]/92 via-[#0B081D]/96 to-[#080614]/98 border border-purple-500/25 hover:border-purple-400/60 shadow-[0_12px_32px_-16px_rgba(124,58,237,0.35)] hover:shadow-[0_18px_42px_-14px_rgba(168,85,247,0.52)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 select-none">
      <div>
        {/* Compact Uniform Preview Frame */}
        <div
          className={`relative ${
            compact ? 'h-[140px] sm:h-[148px]' : 'h-[188px] sm:h-[196px]'
          } bg-[#070814] border-b border-white/10 overflow-hidden`}
        >
          {item.mediaType === 'image' && (
            <button
              type="button"
              onClick={openLightboxForItem}
              className="group relative block w-full h-full overflow-hidden text-left cursor-pointer"
            >
              <SafeMediaImage
                src={item.thumbnailUrl || item.url}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex items-end justify-between p-3 opacity-90 group-hover:opacity-100 transition-opacity">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white">
                  <Eye className="w-3.5 h-3.5 text-[#D8B4FE]" />
                  <span>Quick Preview</span>
                </span>
              </div>
            </button>
          )}

          {item.mediaType === 'mp4_video' && (
            <NativeVideoPlayer
              src={item.url}
              poster={item.thumbnailUrl}
              title={item.title}
              aspectClass="h-full"
              compact
            />
          )}

          {item.mediaType === 'youtube_video' && ytEmbedUrl && (
            <iframe
              src={ytEmbedUrl}
              title={item.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0 bg-black"
            />
          )}

          {item.mediaType === 'instagram_embed' && igEmbedUrl && (
            <iframe
              src={igEmbedUrl}
              title={item.title}
              loading="lazy"
              allowFullScreen
              className="w-full h-full border-0 bg-white"
            />
          )}

          {item.mediaType === 'social_profile' && (
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="group relative w-full h-full bg-gradient-to-br from-[#131030] via-[#0B081D] to-[#210F44] overflow-hidden flex flex-col items-center justify-center text-center p-4 cursor-pointer"
            >
              {item.thumbnailUrl && (
                <SafeMediaImage
                  src={item.thumbnailUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-35 transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#060510]/95 via-[#060510]/65 to-[#060510]/40" />
              <div className="relative z-10 flex flex-col items-center min-w-0 max-w-full">
                {item.avatarUrl ? (
                  <img
                    src={resolveDirectMediaUrl(item.avatarUrl, 'image')}
                    alt={igHandle || item.title}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-11 h-11 rounded-full object-cover border-2 border-[#C084FC] shadow-[0_0_20px_rgba(168,85,247,0.5)] mb-2"
                  />
                ) : (
                  <div className="neon-medallion w-10 h-10 rounded-xl flex items-center justify-center text-[#E9D5FF] mb-2">
                    <Instagram className="w-5 h-5" />
                  </div>
                )}
                <p className="text-sm font-display font-semibold text-white truncate max-w-full">
                  {igHandle || item.title}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 truncate max-w-full">
                  {item.clientIndustry || 'Managed Instagram Account'}
                </p>
              </div>
            </button>
          )}

          {(item.mediaType === 'website_link' || item.mediaType === 'seo_report') && (
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="group relative w-full h-full overflow-hidden bg-[#0E1022] flex flex-col items-center justify-center text-center cursor-pointer"
            >
              {item.thumbnailUrl ? (
                <SafeMediaImage
                  src={item.thumbnailUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="p-4 flex flex-col items-center">
                  <Globe className="w-7 h-7 text-[#A855F7] mb-2" />
                  <p className="text-xs font-semibold text-white line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Live {item.category}</p>
                </div>
              )}
            </button>
          )}
        </div>

        {/* Clean Unboxed Compact Card Body */}
        <div className={`${compact ? 'p-2.5 sm:p-3' : 'p-3.5 sm:p-4'} select-text`}>
          <div className={`flex items-center gap-1.5 ${compact ? 'text-[10.5px] mb-1' : 'text-[11px] mb-1.5'} text-[#D8B4FE] min-w-0`}>
            <span className="shrink-0 font-medium">{item.category}</span>
            {item.clientIndustry && (
              <>
                <span aria-hidden="true" className="text-slate-600 shrink-0">·</span>
                <span className="text-slate-400 truncate">{item.clientIndustry}</span>
              </>
            )}
          </div>
          <h3 className={`${compact ? 'text-[13px] mb-0.5' : 'text-sm mb-1'} font-display font-semibold text-white line-clamp-1`}>
            {item.title}
          </h3>
          <p className={`${compact ? 'text-[11px] leading-snug line-clamp-3' : 'text-xs leading-relaxed line-clamp-2'} text-slate-300`}>
            {item.description}
          </p>
          {item.metricsSummary && (
            <p className={`${compact ? 'text-[10px] mt-1.5' : 'text-[11px] mt-2'} font-mono text-slate-400 tabular-nums truncate`}>
              {item.metricsSummary}
            </p>
          )}
        </div>
      </div>

      {/* Compact Footer Actions */}
      <div className={`${compact ? 'px-2.5 sm:px-3 py-1.5' : 'px-3.5 sm:px-4 py-2.5'} border-t border-white/10 flex items-center justify-between gap-2`}>
        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap transition-colors"
        >
          <Maximize2 className="w-3 h-3 text-[#C084FC]" />
          <span>Details</span>
        </button>

        {item.mediaType === 'image' && !item.externalUrl ? (
          <button
            type="button"
            onClick={openLightboxForItem}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D8B4FE] hover:text-white cursor-pointer whitespace-nowrap transition-colors"
          >
            <span>Full Screen</span>
            <Eye className="w-3 h-3" />
          </button>
        ) : (
          <a
            href={sourceLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D8B4FE] hover:text-white whitespace-nowrap transition-colors"
          >
            <span>
              {sourceLink.endsWith('.pdf')
                ? 'Full PDF'
                : item.mediaType === 'website_link'
                ? 'Visit Site'
                : 'Original Post'}
            </span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </article>
  );
}

export function PortfolioGallery({
  selectedCategory,
  onCategoryChange,
  onOpenLightbox,
  compact = false,
  onViewAllPortfolio,
  onOpenMetaAds,
}: {
  selectedCategory: PortfolioCategory;
  onCategoryChange: (category: PortfolioCategory) => void;
  onOpenLightbox: (images: { url: string; title: string; subtitle?: string }[], index: number) => void;
  compact?: boolean;
  onViewAllPortfolio?: () => void;
  onOpenMetaAds?: () => void;
}) {
  const { projects } = usePortfolio();
  const [visibleCount, setVisibleCount] = useState(12);
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>(compact ? 'carousel' : 'grid');
  const [detailItem, setDetailItem] = useState<PortfolioProjectItem | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [slidesPerView, setSlidesPerView] = useState<number>(() =>
    typeof window !== 'undefined' ? getPortfolioSlidesPerView(window.innerWidth) : 4
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef<{
    active: boolean;
    startX: number;
    scrollStart: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    scrollStart: 0,
    moved: false,
  });

  useEffect(() => {
    setViewMode(compact ? 'carousel' : 'grid');
  }, [compact]);

  useEffect(() => {
    const updatePerView = () => {
      setSlidesPerView(getPortfolioSlidesPerView(window.innerWidth));
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  useEffect(() => {
    setVisibleCount(compact ? 8 : 12);
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [selectedCategory, viewMode, compact]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All Projects') {
      const nonRawScreenshots = projects.filter((p) => p.category !== 'Meta Ads');
      return [...nonRawScreenshots].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.sortOrder - b.sortOrder;
      });
    }
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const totalCount = filtered.length;
  const maxIndex = Math.max(0, totalCount - slidesPerView);
  const needsCarousel = viewMode === 'carousel' && totalCount > slidesPerView;
  const clampedIndex = Math.min(activeIndex, maxIndex);

  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(maxIndex);
    }
  }, [activeIndex, maxIndex]);

  const displayedGrid = filtered.slice(0, visibleCount);

  const imageItems = useMemo(
    () =>
      filtered
        .filter((item) => item.mediaType === 'image')
        .map((item) => ({
          url: resolveDirectMediaUrl(item.thumbnailUrl || item.url, 'image'),
          title: item.title,
          subtitle: item.metricsSummary || item.category,
        })),
    [filtered]
  );

  const scrollToSlide = useCallback(
    (nextIndex: number) => {
      const container = trackRef.current;
      if (!container) return;
      const children = Array.from(container.children) as HTMLElement[];
      if (children.length === 0) return;
      const safeTarget = Math.max(0, Math.min(maxIndex, nextIndex));
      const targetEl = children[safeTarget];
      if (!targetEl) return;
      const baseLeft = children[0].offsetLeft;
      container.scrollTo({
        left: targetEl.offsetLeft - baseLeft,
        behavior: 'smooth',
      });
      setActiveIndex(safeTarget);
    },
    [maxIndex]
  );

  const handleStep = (dir: -1 | 1) => {
    if (!needsCarousel) return;
    if (dir === 1) {
      scrollToSlide(clampedIndex >= maxIndex ? 0 : clampedIndex + 1);
    } else {
      scrollToSlide(clampedIndex <= 0 ? maxIndex : clampedIndex - 1);
    }
  };

  const handleScrollSync = useCallback(() => {
    const container = trackRef.current;
    if (!container || !needsCarousel) return;
    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    const baseLeft = children[0].offsetLeft;
    const currentScroll = container.scrollLeft;
    let closestIdx = 0;
    let smallestDist = Infinity;

    for (let i = 0; i <= maxIndex && i < children.length; i += 1) {
      const dist = Math.abs(children[i].offsetLeft - baseLeft - currentScroll);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  }, [maxIndex, needsCarousel]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!needsCarousel || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button, video, iframe, input, textarea, select')) return;

    const container = trackRef.current;
    if (!container) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollStart: container.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const container = trackRef.current;
    if (!container) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) {
      dragState.current.moved = true;
    }
    container.scrollLeft = dragState.current.scrollStart - dx;
  };

  const finishMouseDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    if (dragState.current.moved) {
      handleScrollSync();
    }
  };

  const totalPages = useMemo(() => {
    if (!needsCarousel) return 0;
    return Math.max(2, Math.ceil(totalCount / slidesPerView));
  }, [needsCarousel, totalCount, slidesPerView]);

  const activePage = useMemo(() => {
    if (!needsCarousel || totalPages <= 1 || maxIndex <= 0) return 0;
    if (clampedIndex >= maxIndex) return totalPages - 1;
    return Math.min(totalPages - 1, Math.floor((clampedIndex / maxIndex) * (totalPages - 1) + 0.25));
  }, [needsCarousel, totalPages, clampedIndex, maxIndex]);

  const pageIndices = useMemo(() => {
    if (totalPages <= 1) return [];
    return Array.from({ length: totalPages }, (_, idx) => idx);
  }, [totalPages]);

  return (
    <section
      id="portfolio"
      className={`section-glow-divider ${
        compact ? 'py-6 lg:py-7' : 'pt-8 pb-20 lg:pb-24'
      } bg-gradient-to-b from-[#060510] via-[#0A071A] to-[#060510] relative overflow-x-hidden`}
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Compact Section Header + View Switcher */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-3 ${
            compact ? 'mb-2.5' : 'mb-8'
          }`}
        >
          <div className="max-w-2xl">
            <p className={`text-[11px] sm:text-xs font-medium text-[#D8B4FE] ${compact ? 'mb-0.5' : 'mb-1'}`}>
              {compact ? 'Featured Portfolio Showcase' : 'Complete Verified Work Archive'}
            </p>
            <h2
              className={`${
                compact ? 'text-xl sm:text-2xl lg:text-[28px] mb-0.5' : 'text-3xl sm:text-4xl lg:text-5xl mb-2'
              } font-display font-bold tracking-tight`}
            >
              <span className="text-white">Port</span>
              <span className="text-neon-gradient">folio</span>
            </h2>
            <p className={`${compact ? 'text-xs leading-snug' : 'text-xs sm:text-sm'} text-slate-300`}>
              Verified Reels, graphics, AI videos, and social profiles — swipe or browse by category.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#110D24] border border-purple-500/25">
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'carousel'
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span>Carousel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Rounded Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Portfolio categories"
          className={`flex items-center justify-start ${
            compact ? 'gap-1.5 pb-1 sm:pb-0 mb-3.5' : 'gap-2 pb-2 sm:pb-0 mb-8'
          } overflow-x-auto sm:flex-wrap scrollbar-none`}
        >
          {CATEGORIES.map((category) => {
            const count =
              category === 'All Projects'
                ? projects.filter((p) => p.category !== 'Meta Ads').length
                : projects.filter((p) => p.category === category).length;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => {
                  if (category === 'Meta Ads' && onOpenMetaAds) {
                    onOpenMetaAds();
                    return;
                  }
                  onCategoryChange(category);
                }}
                className={`${compact ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'} rounded-full font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white border border-purple-300/60 shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                    : 'bg-[#100C24]/90 border border-purple-500/20 text-slate-300 hover:border-purple-400/55 hover:text-white hover:bg-[#171133]'
                }`}
              >
                {category === 'Meta Ads' ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-[#D8B4FE]" />
                    <span>Meta Ads Dashboard</span>
                  </span>
                ) : (
                  <>
                    {category}{' '}
                    <span className="font-mono opacity-75 tabular-nums">({count})</span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {totalCount === 0 ? (
          <div className="glass-surface rounded-2xl p-8 text-center max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-[#D8B4FE] mx-auto mb-3">
              {selectedCategory === 'Website Projects' ? (
                <Globe className="w-5 h-5" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </div>
            <h3 className="text-lg font-display font-semibold text-white mb-1.5">
              Project Preview Coming Soon
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
              No {selectedCategory.toLowerCase()} samples are published yet. New items can be added anytime from the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => onCategoryChange('All Projects')}
              className="px-4 py-2 rounded-full border border-purple-500/35 hover:border-purple-400 text-xs font-medium text-white cursor-pointer"
            >
              Browse All Verified Work
            </button>
          </div>
        ) : viewMode === 'carousel' ? (
          !needsCarousel ? (
            /* Balanced Responsive Row When Items Fit Current Viewport Without Scrolling */
            <div
              className={`grid gap-4 items-stretch mx-auto ${
                totalCount === 1
                  ? 'grid-cols-1 max-w-sm'
                  : totalCount === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
                  : totalCount === 3
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {filtered.map((item) => (
                <PortfolioProjectCard
                  key={item.id}
                  item={item}
                  compact={compact}
                  imageItems={imageItems}
                  onOpenLightbox={onOpenLightbox}
                  onOpenDetail={setDetailItem}
                />
              ))}
            </div>
          ) : (
            /* Smooth Horizontal Carousel with Left/Right Arrows, Touch Swipe & Desktop Mouse Drag */
            <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
              <div className="relative flex items-center gap-2.5 md:gap-3.5">
                {/* Desktop Left Arrow */}
                <button
                  type="button"
                  aria-label="Previous portfolio items"
                  onClick={() => handleStep(-1)}
                  className="hidden md:inline-flex w-10 h-10 rounded-full bg-[#110C28]/95 border border-purple-400/40 hover:border-[#D8B4FE] text-slate-200 hover:text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] hover:shadow-[0_10px_28px_rgba(168,85,247,0.55)] items-center justify-center shrink-0 cursor-pointer transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Horizontal Track */}
                <div className="flex-1 min-w-0 overflow-hidden py-1 -my-1">
                  <div
                    ref={trackRef}
                    onScroll={handleScrollSync}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={finishMouseDrag}
                    onMouseLeave={finishMouseDrag}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Portfolio Showcase Carousel"
                    className={`relative flex items-stretch gap-4 overflow-x-auto scrollbar-none touch-pan-y ${
                      isDragging
                        ? 'cursor-grabbing snap-none select-none'
                        : 'cursor-grab snap-x snap-mandatory scroll-smooth'
                    }`}
                  >
                    {filtered.map((item) => (
                      <div
                        key={item.id}
                        className="snap-start shrink-0 w-full sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)]"
                      >
                        <PortfolioProjectCard
                          item={item}
                          compact={compact}
                          imageItems={imageItems}
                          onOpenLightbox={onOpenLightbox}
                          onOpenDetail={setDetailItem}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop Right Arrow */}
                <button
                  type="button"
                  aria-label="Next portfolio items"
                  onClick={() => handleStep(1)}
                  className="hidden md:inline-flex w-10 h-10 rounded-full bg-[#110C28]/95 border border-purple-400/40 hover:border-[#D8B4FE] text-slate-200 hover:text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] hover:shadow-[0_10px_28px_rgba(168,85,247,0.55)] items-center justify-center shrink-0 cursor-pointer transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Pagination Indicators & Mobile Arrows */}
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Previous portfolio slide"
                  onClick={() => handleStep(-1)}
                  className="md:hidden w-8 h-8 rounded-full bg-[#110C28] border border-purple-400/35 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div
                  className="flex items-center gap-1.5 flex-wrap justify-center max-w-md"
                  role="tablist"
                  aria-label="Portfolio slide pages"
                >
                  {pageIndices.map((pageIdx) => {
                    const active = pageIdx === activePage;
                    const targetSlide =
                      totalPages <= 1
                        ? 0
                        : Math.round((pageIdx / (totalPages - 1)) * maxIndex);
                    return (
                      <button
                        key={pageIdx}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Show portfolio page ${pageIdx + 1}`}
                        onClick={() => scrollToSlide(targetSlide)}
                        className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                          active
                            ? 'w-6 bg-gradient-to-r from-[#A855F7] to-[#D8B4FE] shadow-[0_0_10px_rgba(168,85,247,0.75)]'
                            : 'w-1.5 bg-purple-400/30 hover:bg-purple-300/60'
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Next portfolio slide"
                  onClick={() => handleStep(1)}
                  className="md:hidden w-8 h-8 rounded-full bg-[#110C28] border border-purple-400/35 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        ) : (
          /* Compact Responsive Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 items-stretch">
            {displayedGrid.map((item) => (
              <PortfolioProjectCard
                key={item.id}
                item={item}
                compact={compact}
                imageItems={imageItems}
                onOpenLightbox={onOpenLightbox}
                onOpenDetail={setDetailItem}
              />
            ))}
          </div>
        )}

        {/* Footer Action: View All Projects Button on Homepage or Load More in Grid Mode */}
        {totalCount > 0 &&
          (compact && onViewAllPortfolio ? (
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onViewAllPortfolio}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full btn-neon-primary text-white text-xs font-semibold cursor-pointer"
              >
                <span>Explore Complete Portfolio &amp; Showcases ({projects.length} Items)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            viewMode === 'grid' &&
            filtered.length > visibleCount && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="px-6 py-2.5 rounded-full border border-purple-500/35 hover:border-purple-400 bg-white/[0.03] hover:bg-white/[0.07] text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer"
                >
                  Load More Projects ({filtered.length - visibleCount} remaining)
                </button>
              </div>
            )
          ))}
      </div>

      {/* Project Detail Modal */}
      {detailItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setDetailItem(null)}
        >
          <div
            className="max-w-xl w-full max-h-[90vh] overflow-y-auto glass-surface rounded-2xl p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-[#D8B4FE] mb-1">
                  {detailItem.category}
                  {detailItem.clientIndustry ? ` · ${detailItem.clientIndustry}` : ''}
                </p>
                <h3 className="text-xl font-display font-bold text-white">
                  {detailItem.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setDetailItem(null)}
                className="w-9 h-9 rounded-lg border border-white/10 hover:border-purple-400/50 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailItem.mediaType === 'instagram_embed' && getInstagramEmbedUrl(detailItem.url) && (
              <div className="w-full h-[500px] rounded-xl overflow-hidden bg-white mb-5">
                <iframe
                  src={getInstagramEmbedUrl(detailItem.url)!}
                  title={detailItem.title}
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {detailItem.mediaType === 'image' && (
              <div className="rounded-xl overflow-hidden border border-white/10 mb-5 bg-[#0A0C18]">
                <SafeMediaImage
                  src={detailItem.thumbnailUrl || detailItem.url}
                  alt={detailItem.title}
                  fallbackTitle={detailItem.title}
                  loading="eager"
                  className="w-full max-h-[65vh] object-contain"
                />
              </div>
            )}

            {detailItem.mediaType === 'mp4_video' && (
              <div className="rounded-xl overflow-hidden bg-black mb-5">
                <NativeVideoPlayer
                  src={detailItem.url}
                  poster={detailItem.thumbnailUrl}
                  title={detailItem.title}
                  aspectClass="aspect-[9/14] max-h-[65vh]"
                />
              </div>
            )}

            {detailItem.mediaType === 'youtube_video' && getYouTubeEmbedUrl(detailItem.url) && (
              <div className="aspect-video rounded-xl overflow-hidden bg-black mb-5">
                <iframe
                  src={getYouTubeEmbedUrl(detailItem.url)!}
                  title={detailItem.title}
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            )}

            {detailItem.mediaType === 'social_profile' && (
              <div className="rounded-xl overflow-hidden border border-purple-500/25 bg-[#0A0818] p-5 mb-5 flex items-center gap-4">
                {detailItem.avatarUrl ? (
                  <img
                    src={resolveDirectMediaUrl(detailItem.avatarUrl, 'image')}
                    alt={detailItem.title}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#C084FC]"
                  />
                ) : (
                  <div className="neon-medallion w-14 h-14 rounded-2xl flex items-center justify-center text-[#E9D5FF]">
                    <Instagram className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-base font-display font-semibold text-white truncate">
                    {getInstagramHandle(detailItem.url) || detailItem.title}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {detailItem.clientIndustry || 'Managed Instagram Account'}
                  </p>
                </div>
              </div>
            )}

            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {detailItem.description}
            </p>
            {detailItem.metricsSummary && (
              <p className="text-xs font-mono text-[#D8B4FE] mb-5">
                {detailItem.metricsSummary}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              {(detailItem.externalUrl || detailItem.mediaType !== 'image') && (
                <a
                  href={detailItem.externalUrl || detailItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Open Original Source</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// Reusable Full-Screen Image Lightbox with Keyboard + Swipe Support
export function ImageLightbox({
  images,
  activeIndex,
  onClose,
  onNavigate,
}: {
  images: { url: string; title: string; subtitle?: string }[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, images.length, onClose, onNavigate]);

  if (activeIndex === null || !images[activeIndex]) return null;
  const current = images[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen image preview"
      className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
      onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        if (dx > 50) onNavigate((activeIndex - 1 + images.length) % images.length);
        if (dx < -50) onNavigate((activeIndex + 1) % images.length);
        setTouchStartX(null);
      }}
    >
      <div
        className="flex items-center justify-between gap-4 text-white max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-sm sm:text-base font-display font-semibold truncate">
            {current.title}
          </p>
          <p className="text-xs text-slate-400">
            {current.subtitle ? `${current.subtitle} · ` : ''}
            Image {activeIndex + 1} of {images.length}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close lightbox"
          onClick={onClose}
          className="w-10 h-10 rounded-full border border-white/15 hover:border-purple-400 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
            className="absolute left-0 sm:left-2 z-10 w-10 h-10 rounded-full bg-black/75 border border-white/20 hover:border-purple-400 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <SafeMediaImage
          src={current.url}
          alt={current.title}
          fallbackTitle={current.title}
          loading="eager"
          className="max-h-[78vh] max-w-full object-contain rounded-xl border border-white/15 bg-[#0A0818]"
        />

        {images.length > 1 && (
          <button
            type="button"
            aria-label="Next image"
            onClick={() => onNavigate((activeIndex + 1) % images.length)}
            className="absolute right-0 sm:right-2 z-10 w-10 h-10 rounded-full bg-black/75 border border-white/20 hover:border-purple-400 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <p className="text-center text-xs text-slate-400">
        Use arrow keys or swipe left/right to navigate · Press ESC to close
      </p>
    </div>
  );
}
