import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Film,
  Globe,
  Instagram,
  Layers,
  LayoutGrid,
  Maximize2,
  Play,
  Rows3,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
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
  TiltCard3D,
} from './Interactive3DPrimitives';

export function SpecializedShowcases({
  onSelectConsultation,
  onOpenLightbox,
}: {
  onSelectConsultation: (serviceTitle?: string) => void;
  onOpenLightbox?: (images: { url: string; title: string; subtitle?: string }[], index: number) => void;
}) {
  const { projects } = usePortfolio();

  const socialProjects = useMemo(
    () => projects.filter((p) => p.category === 'Social Media Management'),
    [projects]
  );

  const videoProjects = useMemo(
    () =>
      projects.filter(
        (p) =>
          p.category === 'Instagram Reels' ||
          p.category === 'Video Editing' ||
          p.category === 'AI Video'
      ),
    [projects]
  );

  const graphicProjects = useMemo(
    () =>
      projects.filter(
        (p) => p.category === 'Graphic Designs' || p.category === 'Carousel Designs'
      ),
    [projects]
  );

  const websiteProjects = useMemo(
    () => projects.filter((p) => p.category === 'Website Projects'),
    [projects]
  );

  const seoProjects = useMemo(
    () => projects.filter((p) => p.category === 'SEO Projects'),
    [projects]
  );

  // Interactive Reel Theater active item — IMMEDIATELY playable inline
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videoProjects[0]?.id || '');

  // Graphic Gallery mode (Full Grid default so ALL 10 real graphics are visible immediately, plus 3D Swipeable Carousel!)
  const [graphicLayout, setGraphicLayout] = useState<'grid' | 'carousel'>('grid');
  const [enlargedGraphic, setEnlargedGraphic] = useState<PortfolioProjectItem | null>(null);

  const videoStripRef = useRef<HTMLDivElement | null>(null);
  const graphicCarouselRef = useRef<HTMLDivElement | null>(null);

  const activeVideoIndex = Math.max(
    0,
    videoProjects.findIndex((v) => v.id === selectedVideoId)
  );
  const activeVideo = videoProjects[activeVideoIndex] || videoProjects[0] || null;

  const graphicImageLightboxItems = useMemo(
    () =>
      graphicProjects
        .filter((g) => g.mediaType === 'image' || Boolean(g.thumbnailUrl))
        .map((g) => ({
          url: resolveDirectMediaUrl(g.thumbnailUrl || g.url, 'image'),
          title: g.title,
          subtitle: g.clientIndustry || g.category,
        })),
    [graphicProjects]
  );

  const scrollHorizontal = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(400, el.clientWidth * 0.85), behavior: 'smooth' });
  };

  const stepActiveVideo = (dir: -1 | 1) => {
    if (videoProjects.length === 0) return;
    const nextIdx = (activeVideoIndex + dir + videoProjects.length) % videoProjects.length;
    setSelectedVideoId(videoProjects[nextIdx].id);
  };

  return (
    <>
      {/* =================================================================== */}
      {/* SECTION 7: SOCIAL MEDIA MANAGEMENT PROJECTS                         */}
      {/* =================================================================== */}
      <section
        id="social-media"
        className="section-glow-divider py-20 lg:py-24 bg-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#D8B4FE] mb-2">
                Social Media Management Projects
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                <span className="text-white">Managed </span>
                <span className="text-neon-gradient">Instagram Brands</span>
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              Every profile below is an actual public account supplied in Abhishek&apos;s portfolio record, featuring real account branding and published creative samples.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {socialProjects.map((acct) => {
              const handle = getInstagramHandle(acct.url) || acct.title;
              return (
                <TiltCard3D
                  key={acct.id}
                  intensity={6}
                  className="glass-surface glass-surface-hover rounded-2xl overflow-hidden h-full"
                >
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      {/* Visual Brand Preview Header */}
                      <div className="relative h-36 bg-gradient-to-br from-[#140E33] via-[#0B081D] to-[#231048] border-b border-white/10 overflow-hidden">
                        {acct.thumbnailUrl && (
                          <SafeMediaImage
                            src={acct.thumbnailUrl}
                            alt={`${handle} sample visual`}
                            fallbackTitle={handle}
                            className="w-full h-full object-cover object-top opacity-55"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B081D] via-[#0B081D]/45 to-transparent" />
                        <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {acct.avatarUrl ? (
                              <img
                                src={resolveDirectMediaUrl(acct.avatarUrl, 'image')}
                                alt={handle}
                                loading="lazy"
                                decoding="async"
                                className="w-11 h-11 rounded-full object-cover border-2 border-[#C084FC] shrink-0"
                              />
                            ) : (
                              <div className="neon-medallion neon-medallion-spin w-11 h-11 rounded-full flex items-center justify-center text-[#E9D5FF] shrink-0">
                                <Instagram className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <h3 className="text-base font-display font-semibold text-white truncate">
                                {handle}
                              </h3>
                              <p className="text-[11px] text-[#D8B4FE] truncate">
                                {acct.clientIndustry || 'Instagram Brand'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 sm:p-6">
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {acct.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">
                        Content · Scheduling · Growth
                      </span>
                      <a
                        href={acct.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] hover:text-white whitespace-nowrap"
                      >
                        <span>Open Profile</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 8: VIDEO EDITING & REELS SHOWCASE (NATIVE INLINE MP4 PLAYER) */}
      {/* =================================================================== */}
      <section
        id="video-editing"
        className="section-glow-divider py-20 lg:py-24 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#D8B4FE] mb-2">
                Video Editing &amp; Reels Showcase
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                <span className="text-white">Reels, Shorts &amp; </span>
                <span className="text-neon-gradient">Inline Video Theater</span>
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start md:self-auto">
              <p className="text-xs text-slate-400 hidden sm:block">
                All 12 real Reels &amp; AI Videos play directly on this page with native audio controls
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous video"
                  onClick={() => stepActiveVideo(-1)}
                  className="w-9 h-9 rounded-full bg-[#110D24] border border-purple-500/35 hover:border-purple-300 flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next video"
                  onClick={() => stepActiveVideo(1)}
                  className="w-9 h-9 rounded-full bg-[#110D24] border border-purple-500/35 hover:border-purple-300 flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {activeVideo && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Featured Native Inline Video Player Stage */}
              <div className="lg:col-span-5 glass-surface rounded-2xl overflow-hidden border border-purple-500/30 shadow-[0_24px_60px_rgba(124,58,237,0.2)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeVideo.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.24 }}
                  >
                    {activeVideo.mediaType === 'mp4_video' ? (
                      <NativeVideoPlayer
                        src={activeVideo.url}
                        poster={activeVideo.thumbnailUrl}
                        title={activeVideo.title}
                        aspectClass="aspect-[9/14] max-h-[560px]"
                      />
                    ) : activeVideo.mediaType === 'youtube_video' &&
                      getYouTubeEmbedUrl(activeVideo.url) ? (
                      <div className="bg-black aspect-video">
                        <iframe
                          src={getYouTubeEmbedUrl(activeVideo.url)!}
                          title={activeVideo.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    ) : activeVideo.mediaType === 'instagram_embed' &&
                      getInstagramEmbedUrl(activeVideo.url) ? (
                      <div className="w-full h-[540px] bg-white">
                        <iframe
                          src={getInstagramEmbedUrl(activeVideo.url)!}
                          title={activeVideo.title}
                          loading="lazy"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    ) : (
                      <div className="relative h-[460px] p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#130E2F] via-[#0A081C] to-[#200F40] overflow-hidden">
                        {activeVideo.thumbnailUrl && (
                          <SafeMediaImage
                            src={activeVideo.thumbnailUrl}
                            alt={activeVideo.title}
                            fallbackTitle={activeVideo.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-35"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060510]/95 via-[#060510]/65 to-[#060510]/40" />
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="neon-medallion w-14 h-14 rounded-2xl flex items-center justify-center text-[#E9D5FF] mb-4">
                            <Sparkles className="w-6 h-6" />
                          </div>
                          <p className="text-xs text-[#D8B4FE] mb-1">{activeVideo.category}</p>
                          <h3 className="text-lg font-display font-semibold text-white mb-2">
                            {activeVideo.title}
                          </h3>
                          <p className="text-xs text-slate-300 max-w-xs mb-5 leading-relaxed">
                            {activeVideo.description}
                          </p>
                          <a
                            href={activeVideo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold"
                          >
                            <span>Open Collaboration Profile</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="p-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs bg-[#090717]">
                  <div className="min-w-0">
                    <p className="text-white font-semibold truncate">{activeVideo.title}</p>
                    <p className="text-[11px] text-slate-400">
                      Sample {activeVideoIndex + 1} of {videoProjects.length} · {activeVideo.category}
                    </p>
                  </div>
                  <a
                    href={activeVideo.externalUrl || activeVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#D8B4FE] hover:text-white shrink-0 font-medium"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Interactive Reel & Video Playlist Deck with Real Cover Thumbnails */}
              <div className="lg:col-span-7 space-y-5">
                <div className="glass-surface rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Film className="w-4 h-4 text-[#A855F7]" />
                      <h3 className="text-sm font-display font-semibold text-white">
                        Select Any Reel or AI Video to Play Inline ({videoProjects.length})
                      </h3>
                    </div>
                    <span className="text-xs text-slate-400 hidden sm:inline">
                      Premiere Pro · After Effects · CapCut
                    </span>
                  </div>

                  {/* Mobile-Friendly Horizontal Swipe Strip */}
                  <div className="flex items-center justify-between gap-2 mb-3 lg:hidden">
                    <span className="text-[11px] text-[#D8B4FE]">Swipe to switch Reels</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label="Scroll video strip left"
                        onClick={() => scrollHorizontal(videoStripRef, -1)}
                        className="w-7 h-7 rounded-full bg-white/5 border border-purple-500/30 flex items-center justify-center text-white"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Scroll video strip right"
                        onClick={() => scrollHorizontal(videoStripRef, 1)}
                        className="w-7 h-7 rounded-full bg-white/5 border border-purple-500/30 flex items-center justify-center text-white"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div
                    ref={videoStripRef}
                    className="flex lg:grid lg:grid-cols-2 gap-3 overflow-x-auto lg:overflow-y-auto lg:max-h-[520px] scrollbar-none snap-x snap-mandatory pb-2 lg:pb-0 lg:pr-1"
                  >
                    {videoProjects.map((vid, idx) => {
                      const isCurrent = vid.id === activeVideo.id;
                      return (
                        <button
                          key={vid.id}
                          type="button"
                          onClick={() => setSelectedVideoId(vid.id)}
                          className={`min-w-[260px] lg:min-w-0 snap-start text-left p-3 rounded-xl border transition-all cursor-pointer group flex items-center gap-3 ${
                            isCurrent
                              ? 'bg-[#7C3AED]/22 border-[#C084FC] shadow-[0_0_24px_rgba(168,85,247,0.22)]'
                              : 'bg-white/[0.02] border-white/10 hover:border-purple-400/45 hover:bg-white/[0.04]'
                          }`}
                        >
                          {/* Real Mini Reel Cover Thumbnail */}
                          <div className="relative w-14 h-20 rounded-lg overflow-hidden bg-[#080A16] border border-purple-500/25 shrink-0">
                            {vid.thumbnailUrl ? (
                              <SafeMediaImage
                                src={vid.thumbnailUrl}
                                alt={vid.title}
                                fallbackTitle={vid.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#A855F7]">
                                <Film className="w-4 h-4" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                  isCurrent
                                    ? 'bg-[#A855F7] text-white'
                                    : 'bg-black/65 text-[#E9D5FF]'
                                }`}
                              >
                                <Play className="w-3 h-3 ml-0.5 fill-current" />
                              </span>
                            </div>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[#D8B4FE] mb-1">
                              <span className="truncate">{vid.category}</span>
                              <span className="font-mono text-slate-400 tabular-nums shrink-0">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-white mb-1 line-clamp-1 group-hover:text-[#E9D5FF] transition-colors">
                              {vid.title}
                            </p>
                            <p className="text-[11px] text-slate-400 line-clamp-2">
                              {vid.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 9: GRAPHIC DESIGNING GALLERY (ALL 10 REAL GRAPHICS INLINE)  */}
      {/* =================================================================== */}
      <section
        id="graphic-design"
        className="section-glow-divider py-20 lg:py-24 bg-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#D8B4FE] mb-2">
                Graphic Designing Gallery · Photoshop · Illustrator · Canva
              </p>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                <span className="text-white">Social Posts, Carousels &amp; </span>
                <span className="text-neon-gradient">Ad Creatives</span>
              </h2>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
              <div className="inline-flex items-center p-1 rounded-full bg-[#110D24] border border-purple-500/25">
                <button
                  type="button"
                  onClick={() => setGraphicLayout('grid')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    graphicLayout === 'grid'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>All ({graphicProjects.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGraphicLayout('carousel')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    graphicLayout === 'carousel'
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Rows3 className="w-3.5 h-3.5" />
                  <span>3D Carousel</span>
                </button>
              </div>

              {graphicLayout === 'carousel' && graphicProjects.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Scroll graphics left"
                    onClick={() => scrollHorizontal(graphicCarouselRef, -1)}
                    className="w-9 h-9 rounded-full bg-[#110D24] border border-purple-500/35 hover:border-purple-300 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Scroll graphics right"
                    onClick={() => scrollHorizontal(graphicCarouselRef, 1)}
                    className="w-9 h-9 rounded-full bg-[#110D24] border border-purple-500/35 hover:border-purple-300 flex items-center justify-center text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Immediately Visible High-Res Real Graphic Designs — Full Grid OR Swipeable 3D Carousel */}
          <div
            ref={graphicLayout === 'carousel' ? graphicCarouselRef : undefined}
            className={
              graphicLayout === 'carousel'
                ? 'flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-4 -mx-1 px-1'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
            }
          >
            {graphicProjects.map((gfx, idx) => {
              const igEmbedUrl =
                gfx.mediaType === 'instagram_embed' ? getInstagramEmbedUrl(gfx.url) : null;
              const hasDirectImage = gfx.mediaType === 'image' || Boolean(gfx.thumbnailUrl);

              return (
                <div
                  key={gfx.id}
                  className={
                    graphicLayout === 'carousel'
                      ? 'w-[84vw] sm:w-[320px] shrink-0 snap-start'
                      : 'h-full'
                  }
                >
                  <TiltCard3D
                    intensity={5}
                    className="glass-surface glass-surface-hover rounded-2xl overflow-hidden h-full"
                  >
                    <div className="flex flex-col justify-between h-full">
                      <div>
                        {/* Native Crisp High-Res Graphic Preview */}
                        <div className="relative bg-[#080A16] border-b border-white/10">
                          {hasDirectImage ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (onOpenLightbox && graphicImageLightboxItems.length > 0) {
                                  const resolved = resolveDirectMediaUrl(
                                    gfx.thumbnailUrl || gfx.url,
                                    'image'
                                  );
                                  const imgIdx = graphicImageLightboxItems.findIndex(
                                    (i) => i.url === resolved
                                  );
                                  onOpenLightbox(graphicImageLightboxItems, Math.max(0, imgIdx));
                                } else {
                                  setEnlargedGraphic(gfx);
                                }
                              }}
                              className="group relative block w-full aspect-[4/5] overflow-hidden cursor-pointer"
                            >
                              <SafeMediaImage
                                src={gfx.thumbnailUrl || gfx.url}
                                alt={gfx.title}
                                fallbackTitle={gfx.title}
                                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                                  <Eye className="w-4 h-4 text-[#D8B4FE]" />
                                  Open Full Lightbox
                                </span>
                              </div>
                            </button>
                          ) : igEmbedUrl ? (
                            <div className="w-full h-[450px] bg-white overflow-hidden">
                              <iframe
                                src={igEmbedUrl}
                                title={gfx.title}
                                loading="lazy"
                                className="w-full h-full border-0"
                              />
                            </div>
                          ) : (
                            <div className="aspect-[4/5] p-6 bg-gradient-to-br from-[#141130] to-[#0B081D] flex flex-col items-center justify-center text-center">
                              <Layers className="w-8 h-8 text-[#A855F7] mb-3" />
                              <p className="text-sm font-semibold text-white">{gfx.title}</p>
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[#D8B4FE] mb-1">
                            <span>{gfx.category}</span>
                            <span className="font-mono text-slate-400 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <h3 className="text-sm font-display font-semibold text-white mb-1 line-clamp-1">
                            {gfx.title}
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                            {gfx.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            if (onOpenLightbox && graphicImageLightboxItems.length > 0 && hasDirectImage) {
                              const resolved = resolveDirectMediaUrl(
                                gfx.thumbnailUrl || gfx.url,
                                'image'
                              );
                              const imgIdx = graphicImageLightboxItems.findIndex(
                                (i) => i.url === resolved
                              );
                              onOpenLightbox(graphicImageLightboxItems, Math.max(0, imgIdx));
                            } else {
                              setEnlargedGraphic(gfx);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-medium cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5 text-[#C084FC]" />
                          <span>Zoom</span>
                        </button>
                        <a
                          href={gfx.externalUrl || gfx.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#D8B4FE] hover:text-white font-semibold"
                        >
                          <span>Instagram</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </TiltCard3D>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Enlarged Graphic Lightbox Modal */}
      {enlargedGraphic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged graphic design preview"
          className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setEnlargedGraphic(null)}
        >
          <div
            className="max-w-xl w-full max-h-[90vh] overflow-y-auto glass-surface rounded-2xl p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-[#D8B4FE] mb-1">
                  {enlargedGraphic.category}
                  {enlargedGraphic.clientIndustry ? ` · ${enlargedGraphic.clientIndustry}` : ''}
                </p>
                <h3 className="text-lg font-display font-bold text-white">
                  {enlargedGraphic.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close graphic preview"
                onClick={() => setEnlargedGraphic(null)}
                className="w-9 h-9 rounded-full border border-white/15 hover:border-purple-400 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {enlargedGraphic.mediaType === 'image' || enlargedGraphic.thumbnailUrl ? (
              <div className="rounded-xl overflow-hidden border border-white/10 mb-4 bg-[#080A16]">
                <SafeMediaImage
                  src={enlargedGraphic.thumbnailUrl || enlargedGraphic.url}
                  alt={enlargedGraphic.title}
                  fallbackTitle={enlargedGraphic.title}
                  loading="eager"
                  className="w-full max-h-[65vh] object-contain"
                />
              </div>
            ) : getInstagramEmbedUrl(enlargedGraphic.url) ? (
              <div className="w-full h-[520px] rounded-xl overflow-hidden bg-white mb-4">
                <iframe
                  src={getInstagramEmbedUrl(enlargedGraphic.url)!}
                  title={enlargedGraphic.title}
                  className="w-full h-full border-0"
                />
              </div>
            ) : null}

            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {enlargedGraphic.description}
            </p>
            <div className="flex justify-end pt-3 border-t border-white/10">
              <a
                href={enlargedGraphic.externalUrl || enlargedGraphic.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-neon-primary text-white text-xs font-semibold"
              >
                <span>Open Original Post</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SECTIONS 10 & 11: WEBSITE DESIGNING & SEO PROJECTS                  */}
      {/* =================================================================== */}
      <section
        id="web-seo"
        className="section-glow-divider py-20 lg:py-24 bg-gradient-to-b from-[#060510] via-[#0A071A] to-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-16">
          {/* Section 10: Website Designing Projects */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#D8B4FE] mb-2">
                  Website Designing Projects
                </p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                  <span className="text-white">Website Designing </span>
                  <span className="text-neon-gradient">Projects</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectConsultation('Website Designing')}
                className="text-xs font-semibold text-[#D8B4FE] hover:text-white transition-colors cursor-pointer self-start md:self-auto"
              >
                Request a Website Quote →
              </button>
            </div>

            {websiteProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {websiteProjects.map((site) => (
                  <TiltCard3D
                    key={site.id}
                    intensity={6}
                    className="glass-surface glass-surface-hover rounded-2xl overflow-hidden h-full"
                  >
                    <div className="flex flex-col justify-between h-full">
                      <div>
                        <div className="aspect-[16/10] bg-[#0B0D1D] border-b border-white/10 flex items-center justify-center overflow-hidden">
                          {site.thumbnailUrl ? (
                            <SafeMediaImage
                              src={site.thumbnailUrl}
                              alt={site.title}
                              fallbackTitle={site.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Globe className="w-8 h-8 text-[#A855F7]" />
                          )}
                        </div>
                        <div className="p-6">
                          <h3 className="text-lg font-display font-semibold text-white mb-2">
                            {site.title}
                          </h3>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {site.description}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 py-4 border-t border-white/10 flex justify-end">
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] hover:text-white"
                        >
                          <span>Visit Website</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Business & Service Website Showcase',
                    scope: 'Responsive WordPress & custom UI/UX with WhatsApp lead capture',
                  },
                  {
                    title: 'Campaign Landing Page Funnel',
                    scope: 'High-conversion Meta Ads landing pages built for lead & course sales',
                  },
                  {
                    title: 'Personal Brand Portfolio Build',
                    scope: 'Mobile-responsive personal portfolios with on-page SEO foundation',
                  },
                ].map((slot) => (
                  <TiltCard3D
                    key={slot.title}
                    intensity={5}
                    className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
                  >
                    <div className="flex flex-col justify-between h-full">
                      <div>
                        <div className="aspect-[16/9] rounded-xl bg-[#0B0D1E] border border-dashed border-purple-500/30 flex flex-col items-center justify-center text-center p-4 mb-5">
                          <Globe className="w-7 h-7 text-[#A855F7] mb-2" />
                          <p className="text-xs font-semibold text-white">
                            Project Preview Coming Soon
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Add live screenshots &amp; URLs in Admin Dashboard
                          </p>
                        </div>
                        <h3 className="text-base font-display font-semibold text-white mb-1.5">
                          {slot.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{slot.scope}</p>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            )}
          </div>

          {/* Section 11: SEO Projects */}
          <div id="seo-projects" className="pt-12 border-t border-purple-500/20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#D8B4FE] mb-2">SEO Projects</p>
                <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                  <span className="text-white">SEO &amp; </span>
                  <span className="text-neon-gradient">Search Visibility</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectConsultation('Search Engine Optimization (SEO)')}
                className="text-xs font-semibold text-[#D8B4FE] hover:text-white transition-colors cursor-pointer self-start md:self-auto"
              >
                Request an SEO Audit →
              </button>
            </div>

            {seoProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {seoProjects.map((seo) => (
                  <TiltCard3D
                    key={seo.id}
                    intensity={6}
                    className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
                  >
                    <div className="flex flex-col justify-between h-full">
                      <div>
                        <p className="text-xs text-[#D8B4FE] mb-2">
                          {seo.clientIndustry || 'SEO Case Study'}
                        </p>
                        <h3 className="text-lg font-display font-semibold text-white mb-2">
                          {seo.title}
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed mb-3">
                          {seo.description}
                        </p>
                        {seo.metricsSummary && (
                          <p className="text-xs font-mono text-[#D8B4FE]">{seo.metricsSummary}</p>
                        )}
                      </div>
                      <div className="pt-4 mt-4 border-t border-white/10 flex justify-end">
                        <a
                          href={seo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] hover:text-white"
                        >
                          <span>Inspect Report</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Google Search Console Performance',
                    detail: 'On-page metadata optimization, internal linking & technical audits',
                  },
                  {
                    title: 'Local SEO & Google Business Profile',
                    detail: 'Local map-pack optimization, category alignment & profile growth',
                  },
                  {
                    title: 'Keyword Research & Content Mapping',
                    detail: 'Commercial-intent keyword clusters built for sustainable organic leads',
                  },
                ].map((slot) => (
                  <TiltCard3D
                    key={slot.title}
                    intensity={5}
                    className="glass-surface glass-surface-hover rounded-2xl p-6 h-full"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="neon-medallion w-10 h-10 rounded-xl flex items-center justify-center text-[#E9D5FF]">
                        <Search className="w-5 h-5" />
                      </div>
                      <span className="text-xs text-slate-400">
                        Project Preview Coming Soon
                      </span>
                    </div>
                    <h3 className="text-base font-display font-semibold text-white mb-2">
                      {slot.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{slot.detail}</p>
                  </TiltCard3D>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
