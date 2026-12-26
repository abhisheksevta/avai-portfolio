import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { resolveDirectMediaUrl } from '../data/portfolioData';

/**
 * Interactive 3D perspective tilt card with mouse-following neon violet light sheen
 * and crisp tactile press micro-interaction. GPU-composited transform only.
 */
export function TiltCard3D({
  children,
  className = '',
  intensity = 7,
  glow = true,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glow?: boolean;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transformStyle, setTransformStyle] = useState<string>(
    'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
  );
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity * 2;
    const ry = (px - 0.5) * intensity * 2;
    setTransformStyle(
      `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`
    );
    setSpot({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    setTransformStyle('perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)');
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      style={{
        transform: transformStyle,
        transformStyle: 'preserve-3d',
        transition: spot.active
          ? 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease, box-shadow 180ms ease'
          : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease, box-shadow 220ms ease',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200 z-0"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(168, 85, 247, 0.22), transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Resilient media image with URL resolution (Google Drive/Dropbox/local) and zero-broken-image fallback.
 */
export function SafeMediaImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveDirectMediaUrl(src, 'image');

  if (!resolved || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#161036] via-[#0B081D] to-[#231048] flex flex-col items-center justify-center p-5 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center text-[#D8B4FE] mb-2.5">
          <ImageIcon className="w-5 h-5" />
        </div>
        <p className="text-xs font-semibold text-white line-clamp-2 max-w-[220px]">
          {fallbackTitle || alt}
        </p>
        <p className="text-[11px] text-slate-400 mt-1">Preview unavailable · Click to inspect source</p>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/**
 * Inline HTML5 Native MP4 Video Player with responsive controls, hover preview,
 * play/pause toggle, mute toggle, and mobile playsInline support.
 */
export function NativeVideoPlayer({
  src,
  poster,
  title,
  aspectClass = 'aspect-[9/14]',
  compact = false,
}: {
  src: string;
  poster?: string;
  title: string;
  aspectClass?: string;
  compact?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);

  const resolvedSrc = resolveDirectMediaUrl(src, 'video');
  const resolvedPoster = poster ? resolveDirectMediaUrl(poster, 'image') : undefined;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {
        // Fallback for browsers blocking unmuted playback
        v.muted = true;
        setMuted(true);
        v.play().then(() => setPlaying(true)).catch(() => {});
      });
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const openFullscreen = () => {
    const v = videoRef.current;
    if (v && v.requestFullscreen) {
      v.requestFullscreen().catch(() => {});
    }
  };

  if (error) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#140E30] to-[#080614] flex flex-col items-center justify-center p-4 text-center`}
      >
        <p className="text-xs font-semibold text-white mb-1 line-clamp-1">{title}</p>
        <p className="text-[11px] text-slate-400 mb-3">
          Video stream unavailable inline. Open source below.
        </p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-full btn-neon-primary text-xs font-semibold text-white"
        >
          Open Video File
        </a>
      </div>
    );
  }

  return (
    <div className={`relative ${aspectClass} w-full bg-[#060510] overflow-hidden group`}>
      <video
        ref={videoRef}
        src={resolvedSrc}
        poster={resolvedPoster}
        controls
        playsInline
        muted={muted}
        preload={resolvedPoster ? 'none' : 'metadata'}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setError(true)}
        className="w-full h-full object-cover object-top bg-black"
      />

      {/* Centered Neon Play Overlay when paused so visitors immediately see the crisp real Reel cover */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-center justify-center cursor-pointer transition-opacity"
        >
          <span
            className={`${
              compact ? 'w-12 h-12' : 'w-16 h-16'
            } rounded-full bg-[#7C3AED]/90 hover:bg-[#9333EA] border-2 border-purple-200/80 shadow-[0_0_28px_rgba(168,85,247,0.75)] flex items-center justify-center text-white transition-transform duration-200 group-hover:scale-110`}
          >
            <Play className={`${compact ? 'w-5 h-5 ml-0.5' : 'w-7 h-7 ml-1'} fill-white`} />
          </span>
        </button>
      )}

      {/* Quick Overlay Controls */}
      <div
        className={`pointer-events-none absolute ${
          compact ? 'top-2.5 right-2.5 gap-1' : 'top-3 right-3 gap-1.5'
        } flex items-center opacity-95 group-hover:opacity-100 transition-opacity z-10`}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className={`pointer-events-auto ${
            compact ? 'w-7 h-7' : 'w-8 h-8'
          } rounded-full bg-black/75 border border-purple-400/50 text-white flex items-center justify-center hover:bg-[#7C3AED] transition-colors cursor-pointer`}
        >
          {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className={`pointer-events-auto ${
            compact ? 'w-7 h-7' : 'w-8 h-8'
          } rounded-full bg-black/75 border border-purple-400/50 text-white flex items-center justify-center hover:bg-[#7C3AED] transition-colors cursor-pointer`}
        >
          {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
        </button>
        <button
          type="button"
          onClick={openFullscreen}
          aria-label="Fullscreen video"
          className={`pointer-events-auto ${
            compact ? 'w-7 h-7' : 'w-8 h-8'
          } rounded-full bg-black/75 border border-purple-400/50 text-white flex items-center justify-center hover:bg-[#7C3AED] transition-colors cursor-pointer`}
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
