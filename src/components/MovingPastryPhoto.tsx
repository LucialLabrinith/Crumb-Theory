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
  dropOrder?: number;
  showStatusPill?: boolean;
  compact?: boolean;
}

interface ShapeStyleConfig {
  sizeClass: string;
  borderRadius?: string;
  useScallopClip?: boolean;
  innerBg?: string;
}

const ACTIVE_MOVE_MS = 7500; // Moves fluidly on its own for ~7.5 seconds
const REST_BREAK_MS = 10000; // Calm 10-second rest break when unattended
const TOTAL_CYCLE_MS = ACTIVE_MOVE_MS + REST_BREAK_MS;
const POINTER_WAKE_MS = 1800; // Magnetic arrow follow stays responsive right after cursor movement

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

interface SpringAxis {
  val: number;
  vel: number;
}

function stepSpring(axis: SpringAxis, target: number, stiffness: number, damping: number, dt: number) {
  const force = (target - axis.val) * stiffness;
  axis.vel = (axis.vel + force * dt) * Math.exp(-damping * dt);
  axis.val += axis.vel * dt;
}

/**
 * Frameless sculpted sweet photography with fluid spring physics:
 * - When scrolled into view, each sweet drops down from the top of the current screen
 *   into its designated spot with a playful spring bounce.
 * - Immediately moves fluidly in 3D on its own AND follows your mouse arrow across the screen
 *   with responsive magnetic spring physics (never rigid).
 * - Takes a calm 10-second rest break after ~7.5s unattended; moving the arrow over it or clicking
 *   wakes it immediately, and clicking off settles it gently into a rest break.
 */
export function MovingPastryPhoto({
  src,
  alt,
  variant = 'patisserie',
  shape,
  heightClass = 'h-[245px]',
  phaseDelay = 0,
  dropOrder = 0,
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
  const isVisibleRef = useRef(false);

  // Latest cursor arrow coordinates (anywhere in the viewport)
  const pointerClientRef = useRef<{ x: number; y: number; active: boolean; lastMove: number }>({
    x: 0,
    y: 0,
    active: false,
    lastMove: 0,
  });

  // Spring-driven pose axes for buttery, organic movement (no rigid linear lerp)
  const springsRef = useRef({
    rx: { val: 0, vel: 0 },
    ry: { val: 0, vel: 0 },
    rz: { val: 0, vel: 0 },
    tx: { val: 0, vel: 0 },
    ty: { val: 0, vel: 0 },
    scale: { val: 1, vel: 0 },
    dropY: { val: 0, vel: 0 },
    dropRz: { val: 0, vel: 0 },
  });

  // Scroll drop-from-top state machine
  const dropStateRef = useRef<{
    stage: 'waiting' | 'falling' | 'landed';
    releaseAt: number;
    startOffset: number;
    hasTriggeredOnce: boolean;
  }>({
    stage: 'waiting',
    releaseAt: 0,
    startOffset: -460,
    hasTriggeredOnce: false,
  });

  const cycleOriginRef = useRef<number>(0);
  const manualRestUntilRef = useRef<number>(0);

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

  const startManualRestBreak = () => {
    const now = performance.now();
    manualRestUntilRef.current = now + REST_BREAK_MS;
    cycleOriginRef.current = now - ACTIVE_MOVE_MS;
    if (!isRestingRef.current) {
      isRestingRef.current = true;
      setIsResting(true);
    }
  };

  // Global passive mouse-arrow tracker so pictures respond fluidly to the cursor anywhere nearby
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      pointerClientRef.current.x = e.clientX;
      pointerClientRef.current.y = e.clientY;
      pointerClientRef.current.active = true;
      pointerClientRef.current.lastMove = performance.now();
    };
    const handlePointerLeaveDoc = () => {
      pointerClientRef.current.active = false;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeaveDoc);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeaveDoc);
    };
  }, []);

  // Scroll visibility observer: drops each picture from the TOP of the current viewport into its spot!
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const triggerDropFromTop = () => {
      const rect = el.getBoundingClientRect();
      // Start right at/above the top of the user's current viewport wherever they scrolled to!
      const dropDistance = -Math.max(360, Math.min(rect.top + 155, 760));
      const tiltDir = dropOrder % 2 === 0 ? -1 : 1;
      const sp = springsRef.current;
      sp.dropY.val = dropDistance;
      sp.dropY.vel = 0;
      sp.dropRz.val = tiltDir * 15;
      sp.dropRz.vel = 0;
      sp.rx.val = -24;
      sp.rx.vel = 0;
      sp.scale.val = 0.86;
      sp.scale.vel = 0;

      const now = performance.now();
      dropStateRef.current = {
        stage: 'falling',
        releaseAt: now + dropOrder * 135,
        startOffset: dropDistance,
        hasTriggeredOnce: true,
      };
      // Fresh 7.5s active motion window starts as soon as it drops in!
      cycleOriginRef.current = now + dropOrder * 135 + 420;
      manualRestUntilRef.current = 0;
      if (isRestingRef.current) {
        isRestingRef.current = false;
        setIsResting(false);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            if (dropStateRef.current.stage === 'waiting') {
              triggerDropFromTop();
            }
          } else {
            // Reset to 'waiting' only when scrolled well back above this section,
            // so scrolling down again replays the joyful fall from the top of the screen
            const rect = entry.boundingClientRect;
            if (rect.top > window.innerHeight + 60) {
              dropStateRef.current.stage = 'waiting';
            }
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [dropOrder]);

  // 60fps spring-physics animation loop:
  // 1) Scroll drop-from-top-of-viewport with soft bounce
  // 2) Live organic 3D float + global magnetic arrow following + strong hover/lock steering
  // 3) Graceful 7.5s active -> 10s calm rest cycle when mouse is idle
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const el = containerRef.current;
      const sweetEl = sweetElRef.current;
      const shadowEl = shadowElRef.current;
      const sp = springsRef.current;
      const ds = dropStateRef.current;

      // 1. Scroll-triggered drop-from-top spring
      let dropOpacity = 1;
      if (ds.stage === 'waiting') {
        dropOpacity = 0;
        sp.dropY.val = ds.startOffset;
        sp.dropY.vel = 0;
      } else if (ds.stage === 'falling') {
        if (now < ds.releaseAt) {
          dropOpacity = 0;
        } else {
          dropOpacity = 1;
          // Lively gravity-spring with subtle bouncy landing
          stepSpring(sp.dropY, 0, 155, 10.5, dt);
          stepSpring(sp.dropRz, 0, 125, 9.5, dt);
          if (Math.abs(sp.dropY.val) < 1.2 && Math.abs(sp.dropY.vel) < 14) {
            sp.dropY.val = 0;
            sp.dropY.vel = 0;
            sp.dropRz.val = 0;
            sp.dropRz.vel = 0;
            ds.stage = 'landed';
          }
        }
      } else {
        stepSpring(sp.dropY, 0, 180, 16, dt);
        stepSpring(sp.dropRz, 0, 150, 14, dt);
      }

      // 2. Compute target pose from arrow tracking + organic 3D motion
      const directTracking = isHoveredRef.current || isMouseLockedRef.current;
      const ptr = pointerClientRef.current;
      const ptrRecentlyMoved =
        ptr.active && now - ptr.lastMove < POINTER_WAKE_MS && isVisibleRef.current;
      const inManualRest = !directTracking && now < manualRestUntilRef.current;

      let arrowRx = 0;
      let arrowRy = 0;
      let arrowRz = 0;
      let arrowTx = 0;
      let arrowTy = 0;

      if (el && (directTracking || (ptr.active && isVisibleRef.current && !inManualRest))) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rawDx = ptr.x - cx;
        const rawDy = ptr.y - cy;

        if (directTracking) {
          const dx = Math.max(-1.35, Math.min(1.35, rawDx / Math.max(1, rect.width / 2)));
          const dy = Math.max(-1.35, Math.min(1.35, rawDy / Math.max(1, rect.height / 2)));
          arrowRx = -dy * (isPatisserie ? 25 : 22);
          arrowRy = dx * (isPatisserie ? 35 : 31);
          arrowRz = dx * 6.5;
          arrowTx = dx * 16;
          arrowTy = dy * 13 - 8;
        } else {
          // Smooth magnetic follow of the mouse arrow across the visible screen
          const dist = Math.hypot(rawDx, rawDy);
          const influence = 1 / (1 + dist / 520);
          const nx = Math.max(-1, Math.min(1, rawDx / 280));
          const ny = Math.max(-1, Math.min(1, rawDy / 240));
          const fade = Math.max(0, 1 - Math.max(0, now - ptr.lastMove - 1200) / 1400);
          const k = influence * fade;
          arrowRx = -ny * (isPatisserie ? 14 : 12) * k;
          arrowRy = nx * (isPatisserie ? 22 : 19) * k;
          arrowRz = nx * 4.2 * k;
          arrowTx = nx * 11 * k;
          arrowTy = ny * 8 * k;
        }
      }

      let targetRx = 0;
      let targetRy = 0;
      let targetRz = 0;
      let targetTx = 0;
      let targetTy = 0;
      let targetScale = 1;

      if (directTracking) {
        targetRx = arrowRx;
        targetRy = arrowRy;
        targetRz = arrowRz;
        targetTx = arrowTx;
        targetTy = arrowTy;
        targetScale = 1.07;
        if (isRestingRef.current) {
          isRestingRef.current = false;
          setIsResting(false);
        }
      } else {
        const elapsedRaw = now - cycleOriginRef.current;
        const elapsed =
          elapsedRaw < 0
            ? 0
            : ((elapsedRaw % TOTAL_CYCLE_MS) + TOTAL_CYCLE_MS) % TOTAL_CYCLE_MS;
        const restingNow = inManualRest || (!ptrRecentlyMoved && elapsed >= ACTIVE_MOVE_MS);

        if (restingNow !== isRestingRef.current) {
          isRestingRef.current = restingNow;
          setIsResting(restingNow);
        }

        if (!restingNow) {
          // Smooth start/stop envelope for the autonomous 7.5s float
          let env = 1;
          if (!ptrRecentlyMoved) {
            const edgeFadeMs = 600;
            if (elapsed < edgeFadeMs) {
              env = elapsed / edgeFadeMs;
            } else if (elapsed > ACTIVE_MOVE_MS - edgeFadeMs) {
              env = (ACTIVE_MOVE_MS - elapsed) / edgeFadeMs;
            }
            env = env * env * (3 - 2 * env);
          }

          const t = (now + phaseDelay * 1000) / 1000;
          const baseFreq = isPatisserie ? 1.55 : 1.45;
          const ampY = isPatisserie ? 24 : 20;
          const ampX = isPatisserie ? 10.5 : 9;
          const ampZ = isPatisserie ? 3.8 : 3.2;
          const liftPx = isPatisserie ? 11 : 9;

          const autoRy = (Math.sin(t * baseFreq) * 0.78 + Math.sin(t * baseFreq * 0.52 + 1.1) * 0.22) * ampY * env;
          const autoRx = (Math.cos(t * baseFreq * 1.12) * 0.75 + Math.sin(t * baseFreq * 0.65) * 0.25) * ampX * env;
          const autoRz = Math.sin(t * baseFreq * 0.85 + 0.4) * ampZ * env;
          const autoTx = Math.sin(t * baseFreq * 0.9) * 5.5 * env;
          const autoTy = (-liftPx * (0.5 - 0.5 * Math.cos(t * baseFreq * 1.35))) * env;

          targetRy = autoRy + arrowRy;
          targetRx = autoRx + arrowRx;
          targetRz = autoRz + arrowRz;
          targetTx = autoTx + arrowTx;
          targetTy = autoTy + arrowTy;
          targetScale = 1 + 0.032 * env;
        }
      }

      // Spring stiffness & damping: lively & fluid when tracking arrow, supple when floating
      const stiffness = directTracking ? 175 : 92;
      const damping = directTracking ? 13 : 9.5;
      stepSpring(sp.rx, targetRx, stiffness, damping, dt);
      stepSpring(sp.ry, targetRy, stiffness, damping, dt);
      stepSpring(sp.rz, targetRz, stiffness, damping, dt);
      stepSpring(sp.tx, targetTx, stiffness, damping, dt);
      stepSpring(sp.ty, targetTy, stiffness, damping, dt);
      stepSpring(sp.scale, targetScale, 120, 11, dt);

      const totalTy = sp.ty.val + sp.dropY.val;
      const totalRz = sp.rz.val + sp.dropRz.val;

      if (sweetEl) {
        sweetEl.style.opacity = String(dropOpacity);
        sweetEl.style.transform = `perspective(680px) translate3d(${sp.tx.val.toFixed(
          2
        )}px, ${totalTy.toFixed(2)}px, 0px) rotateY(${sp.ry.val.toFixed(
          2
        )}deg) rotateX(${sp.rx.val.toFixed(2)}deg) rotateZ(${totalRz.toFixed(
          2
        )}deg) scale(${sp.scale.val.toFixed(4)})`;
      }

      if (shadowEl) {
        const dropProgress =
          ds.stage === 'waiting'
            ? 0
            : Math.max(0, Math.min(1, 1 - Math.abs(sp.dropY.val) / Math.max(1, Math.abs(ds.startOffset))));
        const shadowShift = -50 - sp.ry.val * 0.3;
        const shadowScale = (0.35 + 0.58 * dropProgress) - Math.abs(sp.ty.val) * 0.006;
        const shadowOpacity = (0.28 - Math.abs(sp.ty.val) * 0.005) * dropProgress * dropOpacity;
        shadowEl.style.transform = `translateX(${shadowShift.toFixed(
          2
        )}%) scaleX(${Math.max(0.2, shadowScale).toFixed(3)})`;
        shadowEl.style.opacity = Math.max(0, shadowOpacity).toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPatisserie, phaseDelay]);

  // Global click-outside & Escape handler when locked into mouse control
  useEffect(() => {
    if (!isMouseLocked) return;

    const releaseAndRest = () => {
      setIsMouseLocked(false);
      setIsHovered(false);
      startManualRestBreak();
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

    document.addEventListener('pointerdown', handleClickOutside, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMouseLocked]);

  const handlePhotoClick = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    setIsMouseLocked((prev) => {
      const next = !prev;
      if (next) {
        manualRestUntilRef.current = 0;
      } else {
        setIsHovered(false);
        startManualRestBreak();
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
        manualRestUntilRef.current = 0;
        pointerClientRef.current.x = e.clientX;
        pointerClientRef.current.y = e.clientY;
        pointerClientRef.current.active = true;
        pointerClientRef.current.lastMove = performance.now();
        setIsHovered(true);
      }}
      onPointerLeave={() => {
        setIsHovered(false);
      }}
      aria-label={`${alt}. Sculpted rotating studio view. Drops in when scrolled, moves smoothly on its own and follows your cursor arrow; click to lock cursor control or click outside to rest.`}
      className={`relative w-full ${heightClass} flex items-center justify-center bg-transparent select-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] rounded-2xl overflow-visible`}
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
          opacity: 0,
        }}
      />

      {/* Frameless Floating Sculpted Sweet Image */}
      <div className="relative z-10 isolate w-full h-full flex items-center justify-center overflow-visible">
        <div
          ref={sweetElRef}
          className={`relative flex items-center justify-center ${shapeCfg.sizeClass} will-change-transform`}
          style={{
            opacity: 0,
            filter: isMouseLocked
              ? 'drop-shadow(0 22px 28px rgba(110, 30, 42, 0.36))'
              : 'drop-shadow(0 16px 22px rgba(36, 19, 21, 0.25))',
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
              <span>{compact ? 'Cursor · Click Off' : 'Following Arrow · Click Off'}</span>
            </>
          ) : isHovered ? (
            <>
              <MousePointer2 className="w-3 h-3 text-[#B6842D]" />
              <span>{compact ? 'With Arrow' : 'Following Arrow · Click to Lock'}</span>
            </>
          ) : isResting ? (
            <>
              <Pause className="w-3 h-3 text-[#8E6A26]" />
              <span>{compact ? 'Resting · Move' : 'Resting · Move Arrow or Click'}</span>
            </>
          ) : (
            <>
              <RotateCw className="w-3 h-3 text-[#B6842D] animate-spin [animation-duration:3.5s]" />
              <span>{compact ? 'Live 3D' : 'Live 3D · Follows Arrow'}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
