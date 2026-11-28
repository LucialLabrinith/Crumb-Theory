import React, { useEffect, useId, useRef, useState } from 'react';
import { MousePointer2, Pause, RotateCw } from 'lucide-react';

export type SweetShape =
  | 'crescent-pebble'
  | 'tall-capsule'
  | 'cupcake-dome'
  | 'scallop-medallion'
  | 'bakery-arch'
  | 'cocoa-leaf'
  | 'orchard-circle';

interface MovingPastryPhotoProps {
  src: string;
  alt: string;
  variant?: 'patisserie' | 'cake';
  shape?: SweetShape;
  heightClass?: string;
  phaseDelay?: number;
  showStatusPill?: boolean;
  compact?: boolean;
}

interface ShapeStyleConfig {
  sizeClass: string;
  borderRadius?: string;
  useScallopClip?: boolean;
  innerBg?: string;
}

const ACTIVE_MOVE_MS = 7000; // Moves smoothly on its own for ~7 seconds (6–8s)
const REST_BREAK_MS = 10000; // Then stops cleanly for a 10-second break
const TOTAL_CYCLE_MS = ACTIVE_MOVE_MS + REST_BREAK_MS;

const SHAPE_CONFIGS: Record<SweetShape, ShapeStyleConfig> = {
  'crescent-pebble': {
    sizeClass: 'w-[94%] h-[84%] max-w-[290px]',
    borderRadius: '62% 38% 58% 42% / 44% 58% 42% 56%',
    innerBg: '#EFE5D6',
  },
  'tall-capsule': {
    sizeClass: 'w-[72%] h-[94%] max-w-[215px]',
    borderRadius: '50% 50% 50% 50% / 26% 26% 26% 26%',
    innerBg: '#EFE5D6',
  },
  'cupcake-dome': {
    sizeClass: 'w-[84%] h-[94%] max-w-[248px]',
    borderRadius: '50% 50% 24% 24% / 58% 58% 18% 18%',
    innerBg: '#EFE5D6',
  },
  'scallop-medallion': {
    sizeClass: 'w-[210px] h-[210px] max-w-[92%] max-h-[92%]',
    useScallopClip: true,
  },
  'bakery-arch': {
    sizeClass: 'w-[196px] h-[216px] max-w-[88%] max-h-[94%]',
    borderRadius: '50% 50% 14% 14% / 46% 46% 12% 12%',
  },
  'cocoa-leaf': {
    sizeClass: 'w-[218px] h-[196px] max-w-[94%] max-h-[88%]',
    borderRadius: '34% 66% 36% 64% / 60% 38% 62% 40%',
  },
  'orchard-circle': {
    sizeClass: 'w-[208px] h-[208px] max-w-[92%] max-h-[92%]',
    borderRadius: '50%',
  },
};

// Smooth 12-petal artisan Basque parchment medallion path in normalized [0..1] space
const SCALLOP_CLIP_PATH = (() => {
  const petals = 12;
  const cx = 0.5;
  const cy = 0.5;
  const rOuter = 0.495;
  const rInner = 0.435;
  const pts: string[] = [];
  const steps = petals * 2;
  for (let i = 0; i < steps; i++) {
    const a1 = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const a2 = ((i + 1) / steps) * Math.PI * 2 - Math.PI / 2;
    const aMid = (a1 + a2) / 2;
    const rStart = i % 2 === 0 ? rInner : rOuter;
    const rEnd = i % 2 === 0 ? rOuter : rInner;
    const x1 = cx + Math.cos(a1) * rStart;
    const y1 = cy + Math.sin(a1) * rStart;
    const x2 = cx + Math.cos(a2) * rEnd;
    const y2 = cy + Math.sin(a2) * rEnd;
    const rCtrl = rOuter * 1.03;
    const xc = cx + Math.cos(aMid) * rCtrl;
    const yc = cy + Math.sin(aMid) * rCtrl;
    if (i === 0) {
      pts.push(`M ${x1.toFixed(4)} ${y1.toFixed(4)}`);
    }
    pts.push(`Q ${xc.toFixed(4)} ${yc.toFixed(4)} ${x2.toFixed(4)} ${y2.toFixed(4)}`);
  }
  pts.push('Z');
  return pts.join(' ');
})();

/**
 * Frameless sculpted sweet photography:
 * - Each sweet floats freely in its own complementary organic shape (no outer frame box).
 * - Moves gracefully in 3D for ~7 seconds, then smoothly settles and stops for a 10-second break, repeating.
 * - Hovering or clicking wakes it to follow your mouse until clicked off (which then settles into a calm 10-second rest).
 * - Click stops propagation so clicking card text outside opens the Golden Page.
 */
export function MovingPastryPhoto({
  src,
  alt,
  variant = 'patisserie',
  shape,
  heightClass = 'h-[245px]',
  phaseDelay = 0,
  showStatusPill = true,
  compact = false,
}: MovingPastryPhotoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sweetElRef = useRef<HTMLDivElement | null>(null);
  const shadowElRef = useRef<HTMLDivElement | null>(null);

  const rawClipId = useId();
  const scallopClipId = `ct-scallop-${rawClipId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const [isHovered, setIsHovered] = useState(false);
  const [isMouseLocked, setIsMouseLocked] = useState(false);
  const [isResting, setIsResting] = useState(false);

  const isHoveredRef = useRef(false);
  const isMouseLockedRef = useRef(false);
  const isRestingRef = useRef(false);

  const pointerTargetRef = useRef({ rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 });
  const currentPoseRef = useRef({ rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, scale: 1 });
  const cycleOriginRef = useRef<number>(0);

  const isPatisserie = variant === 'patisserie';
  const resolvedShape: SweetShape =
    shape ?? (isPatisserie ? 'crescent-pebble' : 'bakery-arch');
  const shapeCfg = SHAPE_CONFIGS[resolvedShape];

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    isMouseLockedRef.current = isMouseLocked;
  }, [isMouseLocked]);

  const startRestBreak = () => {
    // Shift cycle origin so we immediately enter the 10-second calm rest break
    cycleOriginRef.current = performance.now() - ACTIVE_MOVE_MS;
    if (!isRestingRef.current) {
      isRestingRef.current = true;
      setIsResting(true);
    }
  };

  const updateTiltFromClientPoint = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1.25, Math.min(1.25, (clientX - cx) / Math.max(1, rect.width / 2)));
    const dy = Math.max(-1.25, Math.min(1.25, (clientY - cy) / Math.max(1, rect.height / 2)));

    pointerTargetRef.current = {
      rx: -dy * (isPatisserie ? 22 : 19),
      ry: dx * (isPatisserie ? 32 : 28),
      rz: dx * 4.5,
      tx: dx * 12,
      ty: dy * 10 - 6,
    };
  };

  // Smooth 60fps animation engine: 7s active orbit -> 10s calm rest break -> repeat,
  // with instant seamless handoff to mouse-follow when hovered/clicked.
  useEffect(() => {
    let rafId = 0;
    const staggerMs = Math.abs(phaseDelay) * 350;
    cycleOriginRef.current = performance.now() - staggerMs;

    const tick = (now: number) => {
      const trackingMouse = isHoveredRef.current || isMouseLockedRef.current;
      let targetRx = 0;
      let targetRy = 0;
      let targetRz = 0;
      let targetTx = 0;
      let targetTy = 0;
      let targetScale = 1;

      if (trackingMouse) {
        const pt = pointerTargetRef.current;
        targetRx = pt.rx;
        targetRy = pt.ry;
        targetRz = pt.rz;
        targetTx = pt.tx;
        targetTy = pt.ty;
        targetScale = 1.05;
        if (isRestingRef.current) {
          isRestingRef.current = false;
          setIsResting(false);
        }
      } else {
        const elapsed =
          ((now - cycleOriginRef.current) % TOTAL_CYCLE_MS + TOTAL_CYCLE_MS) % TOTAL_CYCLE_MS;
        const restingNow = elapsed >= ACTIVE_MOVE_MS;

        if (restingNow !== isRestingRef.current) {
          isRestingRef.current = restingNow;
          setIsResting(restingNow);
        }

        if (!restingNow) {
          // Smooth fade-in and fade-out envelope at the start and end of the 7s motion window
          const edgeFadeMs = 650;
          let env = 1;
          if (elapsed < edgeFadeMs) {
            env = elapsed / edgeFadeMs;
          } else if (elapsed > ACTIVE_MOVE_MS - edgeFadeMs) {
            env = (ACTIVE_MOVE_MS - elapsed) / edgeFadeMs;
          }
          // Smoothstep envelope for organic start & stop
          const smoothEnv = env * env * (3 - 2 * env);

          const periodSec = isPatisserie ? 4.2 : 4.4;
          const phase = ((now + phaseDelay * 1000) / (periodSec * 1000)) * Math.PI * 2;
          const ampY = isPatisserie ? 22 : 18;
          const ampX = isPatisserie ? 8.5 : 7;
          const ampZ = isPatisserie ? 2.6 : 2.1;
          const liftPx = isPatisserie ? 9 : 7;

          targetRy = Math.sin(phase) * ampY * smoothEnv;
          targetRx = Math.cos(phase * 1.15) * ampX * smoothEnv;
          targetRz = Math.sin(phase * 0.85) * ampZ * smoothEnv;
          targetTx = Math.sin(phase) * 3.5 * smoothEnv;
          targetTy = (-liftPx * (0.5 - 0.5 * Math.cos(phase * 1.5))) * smoothEnv;
          targetScale = 1 + 0.03 * smoothEnv;
        }
      }

      const cur = currentPoseRef.current;
      const lerp = trackingMouse ? 0.16 : 0.09;
      cur.rx += (targetRx - cur.rx) * lerp;
      cur.ry += (targetRy - cur.ry) * lerp;
      cur.rz += (targetRz - cur.rz) * lerp;
      cur.tx += (targetTx - cur.tx) * lerp;
      cur.ty += (targetTy - cur.ty) * lerp;
      cur.scale += (targetScale - cur.scale) * lerp;

      if (sweetElRef.current) {
        sweetElRef.current.style.transform = `perspective(650px) translate3d(${cur.tx.toFixed(
          2
        )}px, ${cur.ty.toFixed(2)}px, 0px) rotateY(${cur.ry.toFixed(
          2
        )}deg) rotateX(${cur.rx.toFixed(2)}deg) rotateZ(${cur.rz.toFixed(
          2
        )}deg) scale(${cur.scale.toFixed(4)})`;
      }

      if (shadowElRef.current) {
        const shadowShift = -50 - cur.ry * 0.28;
        const shadowScale = 0.92 - Math.abs(cur.ty) * 0.008;
        const shadowOpacity = 0.28 - Math.abs(cur.ty) * 0.006;
        shadowElRef.current.style.transform = `translateX(${shadowShift.toFixed(
          2
        )}%) scaleX(${shadowScale.toFixed(3)})`;
        shadowElRef.current.style.opacity = Math.max(0.14, shadowOpacity).toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPatisserie, phaseDelay]);

  useEffect(() => {
    if (!isMouseLocked) return;

    const handleGlobalMove = (e: PointerEvent) => {
      updateTiltFromClientPoint(e.clientX, e.clientY);
    };

    const releaseAndRest = () => {
      setIsMouseLocked(false);
      setIsHovered(false);
      pointerTargetRef.current = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 };
      startRestBreak();
    };

    const handleClickOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        releaseAndRest();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        releaseAndRest();
      }
    };

    window.addEventListener('pointermove', handleGlobalMove, { passive: true });
    document.addEventListener('pointerdown', handleClickOutside, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointermove', handleGlobalMove);
      document.removeEventListener('pointerdown', handleClickOutside, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMouseLocked, isPatisserie]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateTiltFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    if (!isMouseLocked) {
      pointerTargetRef.current = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 };
    }
  };

  const handlePhotoClick = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    setIsMouseLocked((prev) => {
      const next = !prev;
      if (!next) {
        setIsHovered(false);
        pointerTargetRef.current = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 };
        startRestBreak();
      }
      return next;
    });
  };

  const shapeStyle: React.CSSProperties = shapeCfg.useScallopClip
    ? {
        clipPath: `url(#${scallopClipId})`,
        WebkitClipPath: `url(#${scallopClipId})`,
      }
    : {
        borderRadius: shapeCfg.borderRadius,
      };

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      onClick={handlePhotoClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePhotoClick(e);
        }
      }}
      onPointerEnter={(e) => {
        setIsHovered(true);
        updateTiltFromClientPoint(e.clientX, e.clientY);
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`${alt}. Sculpted rotating studio view. Moves on its own for 7 seconds then rests for 10 seconds; hover or click to guide with your mouse, click outside to stop.`}
      className={`relative w-full ${heightClass} flex items-center justify-center bg-transparent select-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] rounded-2xl`}
    >
      {/* Inline SVG ClipPath for Scalloped Basque Parchment Medallion */}
      {shapeCfg.useScallopClip && (
        <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
          <defs>
            <clipPath id={scallopClipId} clipPathUnits="objectBoundingBox">
              <path d={SCALLOP_CLIP_PATH} />
            </clipPath>
          </defs>
        </svg>
      )}

      {/* Soft Synchronized Shadow Beneath the Floating Sweet */}
      <div
        ref={shadowElRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 bottom-1.5 left-1/2 w-[56%] h-4 rounded-full bg-[#3A2218] blur-md"
        style={{
          transform: 'translateX(-50%) scaleX(0.92)',
          opacity: 0.26,
        }}
      />

      {/* Frameless Floating Sculpted Sweet Image */}
      <div className="relative z-10 isolate w-full h-full flex items-center justify-center">
        <div
          ref={sweetElRef}
          className={`relative flex items-center justify-center ${shapeCfg.sizeClass} will-change-transform`}
          style={{
            filter: isMouseLocked
              ? 'drop-shadow(0 20px 26px rgba(110, 30, 42, 0.34))'
              : 'drop-shadow(0 16px 20px rgba(36, 19, 21, 0.24))',
          }}
        >
          <div
            className={`relative w-full h-full overflow-hidden ${
              isMouseLocked ? 'ring-2 ring-[#C59B43]/85' : 'ring-1 ring-[#C59B43]/35'
            }`}
            style={{
              ...shapeStyle,
              backgroundColor: shapeCfg.innerBg ?? '#EAE0D0',
            }}
          >
            <img
              src={src}
              alt={alt}
              loading="eager"
              decoding="sync"
              draggable={false}
              referrerPolicy="no-referrer"
              className="block w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Subtle Floating Status Cue */}
      {showStatusPill && (
        <div
          className={`pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0]/95 border border-[#C59B43]/45 text-[#241315] shadow-sm whitespace-nowrap ${
            compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-0.5 text-[10.5px]'
          } font-semibold`}
        >
          {isMouseLocked ? (
            <>
              <MousePointer2 className="w-3 h-3 text-[#6E1E2A]" />
              <span>{compact ? 'Mouse · Click Off' : 'Following Mouse · Click Off'}</span>
            </>
          ) : isHovered ? (
            <>
              <MousePointer2 className="w-3 h-3 text-[#B6842D]" />
              <span>{compact ? 'With Mouse' : 'Following Mouse · Click to Lock'}</span>
            </>
          ) : isResting ? (
            <>
              <Pause className="w-3 h-3 text-[#8E6A26]" />
              <span>{compact ? 'Resting · Click' : 'Resting · Hover or Click'}</span>
            </>
          ) : (
            <>
              <RotateCw className="w-3 h-3 text-[#B6842D] animate-spin [animation-duration:3.5s]" />
              <span>{compact ? 'Auto 3D' : 'Auto 3D · Hover or Click'}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
