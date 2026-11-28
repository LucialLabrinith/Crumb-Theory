import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Droplets,
  Film,
  Pause,
  Play,
  Scissors,
} from 'lucide-react';
import {
  CARD_IMAGES,
  HERO_IMAGE,
} from '../data/crumbTheoryData';

export type RealCakeId =
  | 'basque-cheesecake'
  | 'lemon-tea-cake'
  | 'chocolate-walnut-cake'
  | 'cinnamon-apple-cake';

type VideoReelMode = 'cake' | 'pour' | 'slice';

interface CakeShowcasePreset {
  id: RealCakeId;
  label: string;
  tagline: string;
  wholePhoto: string;
  slicedPhoto: string;
  videoUrl?: string;
  pourVideoUrl?: string;
  sliceVideoUrl?: string;
  crumbNotes: string;
}

const CAKE_PRESETS: Record<RealCakeId, CakeShowcasePreset> = {
  'basque-cheesecake': {
    id: 'basque-cheesecake',
    label: 'Burnt Basque Cheesecake · Live Chocolate Pour',
    tagline:
      'Continuous Chocolate Pour & Drip Video · Hover to Tilt · Click to Pause or Play',
    wholePhoto: HERO_IMAGE,
    slicedPhoto: HERO_IMAGE,
    videoUrl: '/assets/aistudio/gemini_generated_video_1bc48966_e663ef1b.mp4',
    pourVideoUrl: '/assets/videos/hero-chocolate-flow.mp4',
    sliceVideoUrl: '/assets/videos/hero-cake-slice.mp4',
    crumbNotes:
      'Caramelized Burnt Basque crust · Silky dark chocolate ganache · Fresh blueberries',
  },
  'lemon-tea-cake': {
    id: 'lemon-tea-cake',
    label: 'Eggless Lemon Tea Cake',
    tagline: 'Translucent Citrus Glaze · Velvet Loaf Crumb',
    wholePhoto: CARD_IMAGES.lemon,
    slicedPhoto: CARD_IMAGES.lemon,
    crumbNotes: 'Essential lemon oil sugar rub · 72-hour tender crumb',
  },
  'chocolate-walnut-cake': {
    id: 'chocolate-walnut-cake',
    label: 'Chocolate Walnut Cake',
    tagline: '55% Couverture Drip · Roasted Walnut Crunch',
    wholePhoto: CARD_IMAGES.chocolateWalnut,
    slicedPhoto: CARD_IMAGES.chocolateWalnut,
    crumbNotes: 'Espresso-bloomed Dutch cocoa · Glossy ganache finish',
  },
  'cinnamon-apple-cake': {
    id: 'cinnamon-apple-cake',
    label: 'Cinnamon Apple Cake',
    tagline: 'Spiced Streusel Crown · Caramelized Orchard Apple',
    wholePhoto: CARD_IMAGES.cinnamonApple,
    slicedPhoto: CARD_IMAGES.cinnamonApple,
    crumbNotes: 'Ceylon cinnamon brown-butter streusel · Moist apple pockets',
  },
};

interface RealFloatingCakeStageProps {
  cakeId?: RealCakeId;
  autoSliceOnMount?: boolean;
  allowCakeSwitch?: boolean;
  compact?: boolean;
  onCutBurst?: () => void;
  onOpenRecipeWidget?: () => void;
  showRecipeButton?: boolean;
}

/**
 * Hero Real Continuous HD Studio Video & Interactive Cake Stage.
 * Plays genuine single-take H.264 MP4 footage continuously without cuts or morphing:
 *  - 'cake'  : Real rotating chocolate & caramel-cream frosted cake
 *  - 'pour'  : Real continuous pouring liquid chocolate waterfall
 *  - 'slice' : Real chef's knife slicing cleanly into a cocoa-dusted layered chocolate cake
 */
export function RealFloatingCakeStage({
  cakeId = 'basque-cheesecake',
  autoSliceOnMount = false,
  allowCakeSwitch = false,
  compact = false,
  onCutBurst,
  onOpenRecipeWidget,
  showRecipeButton = false,
}: RealFloatingCakeStageProps) {
  const [activeCakeId, setActiveCakeId] = useState<RealCakeId>(cakeId);
  const [reelMode, setReelMode] = useState<VideoReelMode>(
    autoSliceOnMount ? 'slice' : 'cake'
  );
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [videoFailed, setVideoFailed] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sweepTimerRef = useRef<number | null>(null);
  const sweepingRef = useRef(false);

  const preset = CAKE_PRESETS[activeCakeId] ?? CAKE_PRESETS['basque-cheesecake'];

  const activeVideoUrl =
    reelMode === 'pour'
      ? preset.pourVideoUrl ?? preset.videoUrl
      : reelMode === 'slice'
      ? preset.sliceVideoUrl
      : preset.videoUrl;

  const showLoopVideo = Boolean(activeVideoUrl) && !videoFailed;
  const activePhoto = reelMode === 'slice' ? preset.slicedPhoto : preset.wholePhoto;

  useEffect(() => {
    setActiveCakeId(cakeId);
    setVideoFailed(false);
  }, [cakeId]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !showLoopVideo) return;
    if (isPaused) {
      vid.pause();
    } else {
      vid.play().catch(() => {
        // Browser autoplay guard handled silently; poster remains visible
      });
    }
  }, [isPaused, showLoopVideo, activeVideoUrl]);

  useEffect(() => {
    return () => {
      if (sweepTimerRef.current !== null) {
        window.clearTimeout(sweepTimerRef.current);
      }
    };
  }, []);

  const handlePointerEnter = () => {
    if (isPaused || sweepingRef.current) return;
    sweepingRef.current = true;
    setTilt({ rx: 3, ry: -9 });
    sweepTimerRef.current = window.setTimeout(() => {
      setTilt({ rx: -2, ry: 9 });
      sweepTimerRef.current = window.setTimeout(() => {
        setTilt({ rx: 0, ry: 0 });
        sweepingRef.current = false;
      }, 650);
    }, 650);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPaused || sweepingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: -ny * 10,
      ry: nx * 12,
    });
  };

  const handlePointerLeave = () => {
    if (isPaused) return;
    setTilt({ rx: 0, ry: 0 });
  };

  const handleClickStage = () => {
    setIsPaused((prev) => !prev);
  };

  const handleSelectReel = (mode: VideoReelMode) => {
    setReelMode(mode);
    setIsPaused(false);
    setVideoFailed(false);
    if (mode === 'slice') {
      onCutBurst?.();
    }
  };

  const activeBadgeText =
    reelMode === 'pour'
      ? 'Live Chocolate Waterfall · Click to Pause'
      : reelMode === 'slice'
      ? 'Live Cake Slice · Click to Pause'
      : 'Continuous Chocolate Drip Video · Click to Pause';

  return (
    <div className="relative w-full select-none">
      {/* Real Continuous HD Studio Video Stage */}
      <div
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClickStage}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClickStage();
          }
        }}
        aria-label={`${preset.label}. Continuous real HD video. Move mouse to tilt gently, click to pause or resume.`}
        className={`relative w-full ${
          compact ? 'max-w-[520px] mx-auto aspect-[16/9]' : 'max-w-[780px] mx-auto aspect-[16/9]'
        } flex items-center justify-center perspective-1400 cursor-pointer`}
      >
        <motion.div
          animate={{
            rotateX: tilt.rx,
            rotateY: tilt.ry,
            y: isPaused ? 0 : [0, -4, 0],
          }}
          transition={{
            rotateX: { type: 'spring', stiffness: 130, damping: 20 },
            rotateY: { type: 'spring', stiffness: 130, damping: 20 },
            y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="relative w-full h-full rounded-[2rem] p-[3px] shadow-[0_32px_70px_-22px_rgba(36,19,21,0.44)] preserve-3d"
          style={{
            background:
              'linear-gradient(135deg, #F0D284 0%, #C59B43 32%, #6E1E2A 68%, #DFB75E 100%)',
          }}
        >
          <div className="relative w-full h-full rounded-[1.82rem] overflow-hidden bg-[#F5EFE3]">
            {showLoopVideo ? (
              <video
                key={activeVideoUrl}
                ref={videoRef}
                src={activeVideoUrl}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onError={() => setVideoFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={activePhoto}
                alt={`${preset.label} — ${
                  reelMode === 'slice' ? 'sliced creamy interior' : 'studio view'
                }`}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover"
              />
            )}

            {/* Subtle warm vignette along the bottom edge so the badge stays crystal clear */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#19090B]/60 via-[#19090B]/15 to-transparent"
            />

            {!compact && (
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF6F0]/95 border border-[#C59B43]/40 text-[11px] font-semibold text-[#241315] shadow-sm">
                {isPaused ? (
                  <>
                    <Play className="w-3 h-3 text-[#6E1E2A]" />
                    <span>Paused · Click to Resume Video</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3 text-[#B6842D]" />
                    <span>{activeBadgeText}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Caption & Interactive Controls Cleanly Below */}
      <div className="mt-5 flex flex-col items-center gap-3 text-center">
        <div className="space-y-0.5 rounded-2xl bg-[#FAF6F0]/90 px-4 py-1.5">
          <div className="font-serif text-base sm:text-lg font-semibold text-[#241315]">
            {reelMode === 'pour' && preset.pourVideoUrl
              ? 'Continuous Molten Chocolate Pour'
              : reelMode === 'slice' && preset.sliceVideoUrl
              ? 'Layered Chocolate Cake · Live Slice'
              : preset.label}
          </div>
          <p className="text-xs text-[#4A2E31]">
            {reelMode === 'slice' ? preset.crumbNotes : preset.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {preset.videoUrl && (
            <>
              <button
                type="button"
                onClick={() => handleSelectReel('cake')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
                  reelMode === 'cake'
                    ? 'bg-[#6E1E2A] text-[#FAF6F0]'
                    : 'bg-[#F3ECE1] text-[#6E1E2A] border border-[#6E1E2A]/20 hover:bg-[#EAE0D0]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Basque Cake Pour Video</span>
              </button>

              {preset.pourVideoUrl && (
                <button
                  type="button"
                  onClick={() => handleSelectReel('pour')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
                    reelMode === 'pour'
                      ? 'bg-[#6E1E2A] text-[#FAF6F0]'
                      : 'bg-[#F3ECE1] text-[#6E1E2A] border border-[#6E1E2A]/20 hover:bg-[#EAE0D0]'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Molten Chocolate Pour</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleSelectReel('slice')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-sm ${
                  reelMode === 'slice'
                    ? 'bg-[#6E1E2A] text-[#FAF6F0]'
                    : 'bg-[#F3ECE1] text-[#6E1E2A] border border-[#6E1E2A]/20 hover:bg-[#EAE0D0]'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Slice &amp; Reveal Video</span>
              </button>
            </>
          )}

          {showRecipeButton && onOpenRecipeWidget && (
            <button
              type="button"
              onClick={onOpenRecipeWidget}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#FAF6F0] text-[#241315] border border-[#C59B43]/60 hover:bg-[#F3ECE1] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#B6842D]" />
              <span>Open Recipe &amp; Scaler</span>
            </button>
          )}
        </div>

        {allowCakeSwitch && (
          <div
            role="tablist"
            aria-label="Switch real studio cake preview"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-[#F3ECE1]/95 border border-[#6E1E2A]/14"
          >
            {(Object.keys(CAKE_PRESETS) as RealCakeId[]).map((id) => {
              const active = activeCakeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCakeId(id);
                    setReelMode('cake');
                    setIsPaused(false);
                    setVideoFailed(false);
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                      : 'text-[#4A2E31] hover:text-[#241315]'
                  }`}
                >
                  <span>
                    {id === 'basque-cheesecake'
                      ? 'Cheesecake Drip'
                      : id === 'lemon-tea-cake'
                      ? 'Lemon Tea'
                      : id === 'chocolate-walnut-cake'
                      ? 'Choco Walnut'
                      : 'Cinnamon Apple'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
