import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquareHeart,
  MessageSquareQuote,
  PlayCircle,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  TestimonialItem,
  getInstagramEmbedUrl,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
} from '../data/portfolioData';

function ReviewVideoModal({
  item,
  onClose,
}: {
  item: TestimonialItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item || !item.videoUrl) return null;
  const yt = getYouTubeEmbedUrl(item.videoUrl);
  const ig = getInstagramEmbedUrl(item.videoUrl);
  const direct = isDirectVideoUrl(item.videoUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video review from ${item.clientName}`}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl glass-surface rounded-2xl overflow-hidden border border-purple-400/35"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-display font-semibold text-white">
              {item.clientName} · {item.businessName}
            </p>
            <p className="text-xs text-[#D8B4FE]">Client Video Review</p>
          </div>
          <button
            type="button"
            aria-label="Close video review"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-5 bg-[#05040C]">
          {yt ? (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
              <iframe
                src={yt}
                title={`Review video by ${item.clientName}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : direct ? (
            <video
              src={item.videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full max-h-[65vh] rounded-xl bg-black"
            />
          ) : ig ? (
            <div className="aspect-[9/12] max-h-[65vh] mx-auto rounded-xl overflow-hidden bg-black">
              <iframe
                src={ig}
                title={`Instagram video review by ${item.clientName}`}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="py-10 text-center space-y-4">
              <p className="text-sm text-slate-300">
                Open this client&apos;s video review link:
              </p>
              <a
                href={item.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-neon-primary text-sm font-semibold text-white"
              >
                <span>Open Video Review</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const REVIEW_PREVIEW_CHAR_LIMIT = 220;

function ClientReviewCard({
  item,
  onPlayVideo,
  compact = false,
}: {
  item: TestimonialItem;
  onPlayVideo: (item: TestimonialItem) => void;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isLong = item.review.length > REVIEW_PREVIEW_CHAR_LIMIT;
  const displayedReview =
    isLong && !expanded
      ? `${item.review.slice(0, REVIEW_PREVIEW_CHAR_LIMIT).trimEnd()}...`
      : item.review;

  const designationLine = item.role
    ? `${item.role} · ${item.businessName}`
    : item.businessName;

  const contextSegments: string[] = [];
  if (item.businessCategory) contextSegments.push(item.businessCategory);
  if (item.servicesUsed && item.servicesUsed.length > 0) {
    contextSegments.push(item.servicesUsed.join(' · '));
  }

  return (
    <article
      className={`h-full flex flex-col justify-between rounded-xl ${
        compact ? 'p-3.5 sm:p-4' : 'p-6 sm:p-7 rounded-2xl'
      } bg-gradient-to-b from-[#130E2C]/90 via-[#0B081D]/95 to-[#080614]/98 border border-purple-500/25 hover:border-purple-400/55 shadow-[0_14px_38px_-18px_rgba(124,58,237,0.38)] hover:shadow-[0_20px_48px_-16px_rgba(168,85,247,0.52)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5`}
    >
      {/* Top: Client Header (Avatar + Name + Designation/Business) + Star Rating */}
      <div>
        <div className={`flex items-start justify-between gap-2.5 ${compact ? 'mb-2' : 'mb-4'}`}>
          <div className={`flex items-center ${compact ? 'gap-2.5' : 'gap-3.5'} min-w-0`}>
            {item.avatarUrl ? (
              <img
                src={item.avatarUrl}
                alt={item.clientName}
                referrerPolicy="no-referrer"
                draggable={false}
                className={`${compact ? 'w-10 h-10' : 'w-12 h-12'} rounded-full object-cover border border-purple-400/45 shadow-[0_0_16px_rgba(168,85,247,0.3)] shrink-0`}
              />
            ) : (
              <div className={`neon-medallion ${compact ? 'w-10 h-10 text-sm' : 'w-12 h-12 text-base'} rounded-full flex items-center justify-center font-display font-semibold text-white shrink-0`}>
                {item.clientName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h3 className={`${compact ? 'text-sm' : 'text-base'} font-display font-semibold text-white truncate leading-tight`}>
                {item.clientName}
              </h3>
              <p className={`${compact ? 'text-[11px]' : 'text-xs mt-0.5'} text-slate-400 truncate`}>
                {designationLine}
              </p>
            </div>
          </div>

          {item.verified && (
            <span
              title="Verified Client Review"
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#D8B4FE] shrink-0 pt-0.5"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-[#A855F7]" />
              <span>Verified</span>
            </span>
          )}
        </div>

        {/* 1-5 Star Rating Row */}
        <div className={`flex items-center justify-between gap-2 ${compact ? 'mb-2' : 'mb-4'}`}>
          <div
            className="flex items-center gap-0.5"
            aria-label={`Rated ${item.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${
                  i < item.rating
                    ? 'text-[#D8B4FE] fill-[#A855F7]'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>
          {item.wouldRecommend === true && (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-300/95">
              <ThumbsUp className="w-3 h-3" />
              <span>Recommends</span>
            </span>
          )}
        </div>

        {/* Written Review */}
        <blockquote className={`${compact ? 'text-xs sm:text-[12.5px] leading-snug' : 'text-sm sm:text-[15px] leading-relaxed'} text-slate-200 break-words`}>
          &ldquo;{displayedReview}&rdquo;
        </blockquote>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-1.5 text-[11px] font-semibold text-[#D8B4FE] hover:text-white cursor-pointer transition-colors"
          >
            {expanded ? 'Show less' : 'Read full review'}
          </button>
        )}
      </div>

      {/* Bottom: Context Metadata & Optional Video/External Links */}
      <div className={`${compact ? 'pt-2.5 mt-2.5 space-y-1.5' : 'pt-4 mt-5 space-y-2.5'} border-t border-purple-500/15`}>
        {contextSegments.length > 0 && (
          <p className="text-[10.5px] text-[#D8B4FE]/85 leading-snug line-clamp-2">
            {contextSegments.join(' · ')}
          </p>
        )}

        {(item.videoUrl || item.websiteUrl || item.socialProfileUrl) && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {item.videoUrl && (
              <button
                type="button"
                onClick={() => onPlayVideo(item)}
                className="inline-flex items-center gap-1.5 font-semibold text-[#D8B4FE] hover:text-white cursor-pointer transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#A855F7]" />
                <span>Watch Video</span>
              </button>
            )}
            {item.websiteUrl && (
              <a
                href={item.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-400 hover:text-[#D8B4FE] transition-colors"
              >
                <span>Website</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {item.socialProfileUrl && (
              <a
                href={item.socialProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-400 hover:text-[#D8B4FE] transition-colors"
              >
                <span>Profile</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function getSlidesPerView(width: number): number {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
}

export function ClientReviewsCarousel({
  testimonials,
  ownerName,
  headingAs = 'h2',
  compact = false,
  onOpenReviewModal,
  footerAction,
}: {
  testimonials: TestimonialItem[];
  ownerName: string;
  headingAs?: 'h1' | 'h2';
  compact?: boolean;
  onOpenReviewModal?: () => void;
  footerAction?: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [slidesPerView, setSlidesPerView] = useState<number>(() =>
    typeof window !== 'undefined' ? getSlidesPerView(window.innerWidth) : 3
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [activeVideoReview, setActiveVideoReview] = useState<TestimonialItem | null>(null);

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
    const updatePerView = () => {
      setSlidesPerView(getSlidesPerView(window.innerWidth));
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const totalCount = testimonials.length;
  const maxIndex = Math.max(0, totalCount - slidesPerView);
  const needsCarousel = totalCount > slidesPerView;

  const clampedIndex = Math.min(activeIndex, maxIndex);

  useEffect(() => {
    if (activeIndex > maxIndex) {
      setActiveIndex(maxIndex);
    }
  }, [activeIndex, maxIndex]);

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

  // Desktop mouse drag-to-scroll without interfering with card clicks/text links
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!needsCarousel || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input, textarea, select')) return;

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

  const dotIndices = useMemo(
    () => Array.from({ length: maxIndex + 1 }, (_, idx) => idx),
    [maxIndex]
  );

  const HeadingTag = headingAs;

  return (
    <div className={`${compact ? 'space-y-3' : 'space-y-8'} overflow-x-hidden`}>
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
        <div className="max-w-2xl">
          <HeadingTag
            className={`${
              headingAs === 'h1'
                ? 'text-3xl sm:text-5xl mb-2.5'
                : compact
                ? 'text-xl sm:text-2xl lg:text-[28px] mb-0.5'
                : 'text-3xl sm:text-4xl mb-2.5'
            } font-display font-bold tracking-tight`}
          >
            <span className="text-white">Client </span>
            <span className="text-neon-gradient">Reviews</span>
          </HeadingTag>
          <p className={`${compact ? 'text-xs leading-snug' : 'text-xs sm:text-sm leading-relaxed'} text-slate-300`}>
            What my clients say about working with me.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenReviewModal && (
            <button
              type="button"
              onClick={onOpenReviewModal}
              className={`inline-flex items-center gap-1.5 ${compact ? 'px-4 py-1.5 text-xs' : 'px-5 py-2 text-xs sm:text-sm'} rounded-full btn-neon-primary font-semibold text-white cursor-pointer whitespace-nowrap`}
            >
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>Share Your Experience</span>
            </button>
          )}
          {footerAction}
        </div>
      </div>

      {/* Reviews Content */}
      {totalCount === 0 ? (
        <div className="glass-surface rounded-2xl p-6 sm:p-7 max-w-3xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="neon-medallion w-12 h-12 rounded-xl flex items-center justify-center text-[#E9D5FF] shrink-0">
                <MessageSquareQuote className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-display font-semibold text-white mb-1">
                  Verified Client Reviews
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  100% authentic review policy — worked with {ownerName} on Meta Ads, Reels, SEO, or Website Design? Share your experience and it will appear here right after verification.
                </p>
              </div>
            </div>
            {onOpenReviewModal && (
              <button
                type="button"
                onClick={onOpenReviewModal}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-purple-400/45 hover:border-purple-300 text-xs sm:text-sm font-semibold text-white cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Write a Review</span>
              </button>
            )}
          </div>
        </div>
      ) : !needsCarousel ? (
        /* Static Centered Grid when total approved reviews fit in current viewport (1, 2, or 3 reviews) */
        <div
          className={`grid gap-5 items-stretch mx-auto ${
            totalCount === 1
              ? 'grid-cols-1 max-w-md'
              : totalCount === 2
              ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {testimonials.map((item) => (
            <ClientReviewCard
              key={item.id}
              item={item}
              compact={compact}
              onPlayVideo={setActiveVideoReview}
            />
          ))}
        </div>
      ) : (
        /* Full Horizontal Carousel (3 desktop / 2 tablet / 1 mobile) with flanking arrows, touch swipe, & mouse drag */
        <div className="space-y-4">
          <div className="relative flex items-center gap-3 md:gap-4">
            {/* Desktop Left Arrow */}
            <button
              type="button"
              aria-label="Previous client review"
              onClick={() => handleStep(-1)}
              className="hidden md:inline-flex w-10 h-10 rounded-full bg-[#110C28]/95 border border-purple-400/40 hover:border-[#D8B4FE] text-slate-200 hover:text-white shadow-[0_8px_26px_rgba(124,58,237,0.3)] hover:shadow-[0_10px_30px_rgba(168,85,247,0.55)] items-center justify-center shrink-0 cursor-pointer transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Horizontal Scroll Track */}
            <div className="flex-1 min-w-0 overflow-hidden py-2 -my-2">
              <div
                ref={trackRef}
                onScroll={handleScrollSync}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={finishMouseDrag}
                onMouseLeave={finishMouseDrag}
                role="region"
                aria-roledescription="carousel"
                aria-label="Client Reviews Carousel"
                className={`relative flex items-stretch gap-5 lg:gap-6 overflow-x-auto scrollbar-none touch-pan-y ${
                  isDragging
                    ? 'cursor-grabbing snap-none select-none'
                    : 'cursor-grab snap-x snap-mandatory scroll-smooth'
                }`}
              >
                {testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="snap-start shrink-0 w-full sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-48px)/3)]"
                  >
                    <ClientReviewCard
                      item={item}
                      compact={compact}
                      onPlayVideo={setActiveVideoReview}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop Right Arrow */}
            <button
              type="button"
              aria-label="Next client review"
              onClick={() => handleStep(1)}
              className="hidden md:inline-flex w-10 h-10 rounded-full bg-[#110C28]/95 border border-purple-400/40 hover:border-[#D8B4FE] text-slate-200 hover:text-white shadow-[0_8px_26px_rgba(124,58,237,0.3)] hover:shadow-[0_10px_30px_rgba(168,85,247,0.55)] items-center justify-center shrink-0 cursor-pointer transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Pagination Indicators & Subtle Mobile Swipe Cue */}
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Review pages">
              {dotIndices.map((idx) => {
                const active = idx === clampedIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show review slide ${idx + 1}`}
                    onClick={() => scrollToSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      active
                        ? 'w-7 bg-gradient-to-r from-[#A855F7] to-[#D8B4FE] shadow-[0_0_12px_rgba(168,85,247,0.75)]'
                        : 'w-2 bg-purple-400/30 hover:bg-purple-300/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ReviewVideoModal
        item={activeVideoReview}
        onClose={() => setActiveVideoReview(null)}
      />
    </div>
  );
}
