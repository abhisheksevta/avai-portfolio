// ============================================================================
// LOCAL PORTFOLIO MEDIA RESOLVER & LEGACY PATH FALLBACK
// Normalizes local portfolio media paths (mapping any legacy .png/.jpg paths
// stored in older records to their optimized .webp equivalents in /public)
// and serves all portfolio images, MP4 reels, and PDFs directly from local
// static assets with zero external CDN or environment-variable requirements.
// ============================================================================

/**
 * Maps legacy pre-optimization local filenames (which may still exist inside
 * older Firestore documents) to their optimized WebP equivalents.
 */
const LEGACY_EXTENSION_REMAP: Record<string, string> = {
  '/assets/meta-ads/page-1.png': '/assets/meta-ads/page-1.webp',
  '/assets/meta-ads/page-2.png': '/assets/meta-ads/page-2.webp',
  '/assets/meta-ads/page-3.png': '/assets/meta-ads/page-3.webp',
  '/assets/meta-ads/page-4.png': '/assets/meta-ads/page-4.webp',
  '/assets/meta-ads/page-5.png': '/assets/meta-ads/page-5.webp',
  '/assets/portfolio/graphics/gfx-4.jpg': '/assets/portfolio/graphics/gfx-4.webp',
  '/assets/portfolio/graphics/gfx-5.jpg': '/assets/portfolio/graphics/gfx-5.webp',
  '/assets/portfolio/graphics/gfx-6.jpg': '/assets/portfolio/graphics/gfx-6.webp',
  '/assets/portfolio/graphics/gfx-7.jpg': '/assets/portfolio/graphics/gfx-7.webp',
  '/assets/portfolio/graphics/gfx-8.jpg': '/assets/portfolio/graphics/gfx-8.webp',
  '/assets/portfolio/graphics/gfx-9.jpg': '/assets/portfolio/graphics/gfx-9.webp',
  '/assets/portfolio/graphics/gfx-10.jpg': '/assets/portfolio/graphics/gfx-10.webp',
  '/assets/portfolio/reels/reel-1.jpg': '/assets/portfolio/reels/reel-1.webp',
  '/assets/portfolio/reels/reel-2.jpg': '/assets/portfolio/reels/reel-2.webp',
  '/assets/portfolio/reels/reel-3.jpg': '/assets/portfolio/reels/reel-3.webp',
  '/assets/portfolio/reels/reel-4.jpg': '/assets/portfolio/reels/reel-4.webp',
  '/assets/portfolio/reels/reel-5.jpg': '/assets/portfolio/reels/reel-5.webp',
  '/assets/portfolio/reels/reel-6.jpg': '/assets/portfolio/reels/reel-6.webp',
  '/assets/portfolio/reels/reel-7.jpg': '/assets/portfolio/reels/reel-7.webp',
  '/assets/portfolio/reels/reel-8.jpg': '/assets/portfolio/reels/reel-8.webp',
  '/assets/portfolio/reels/reel-9.jpg': '/assets/portfolio/reels/reel-9.webp',
  '/assets/portfolio/reels/reel-10.jpg': '/assets/portfolio/reels/reel-10.webp',
  '/assets/portfolio/reels/ai-vid-1.jpg': '/assets/portfolio/reels/ai-vid-1.webp',
  '/assets/portfolio/reels/ai-vid-2.jpg': '/assets/portfolio/reels/ai-vid-2.webp',
  '/assets/portfolio/avatars/aasttha.apg.sahyogi.jpg':
    '/assets/portfolio/avatars/aasttha.apg.sahyogi.webp',
  '/assets/portfolio/avatars/ds_global_visa_consultancy.jpg':
    '/assets/portfolio/avatars/ds_global_visa_consultancy.webp',
  '/assets/portfolio/avatars/shrichand.com.in.jpg':
    '/assets/portfolio/avatars/shrichand.com.in.webp',
  '/assets/portfolio/avatars/smittiichatturvedi.jpg':
    '/assets/portfolio/avatars/smittiichatturvedi.webp',
  '/assets/portfolio/avatars/vikramm.apg.sahyogi.jpg':
    '/assets/portfolio/avatars/vikramm.apg.sahyogi.webp',
};

export function normalizeLocalMediaPath(rawPath: string): string {
  const trimmed = (rawPath || '').trim();
  if (!trimmed) return '';
  return LEGACY_EXTENSION_REMAP[trimmed] || trimmed;
}

/**
 * Resolves a portfolio media path locally:
 * 1. Remaps legacy .jpg/.png portfolio paths to optimized .webp assets in /public.
 * 2. Preserves all local /assets/* URLs cleanly with no external env vars required.
 */
export function resolvePortfolioMediaUrl(localPath: string): string {
  return normalizeLocalMediaPath(localPath);
}
