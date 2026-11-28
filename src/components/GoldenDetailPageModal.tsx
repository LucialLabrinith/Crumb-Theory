import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  FlaskConical,
  MessageSquarePlus,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { GoldenDetailItem } from '../types/storefront';
import { voiceNarrator } from '../utils/voiceNarrator';

interface GoldenDetailPageModalProps {
  item: GoldenDetailItem | null;
  onClose: () => void;
  onEnquireItem: (topic: string, itemRef: string) => void;
}

const GOLD_FOIL_BG =
  'linear-gradient(135deg, #F6DC8C 0%, #E5BA55 24%, #CE9A35 50%, #ECC86C 76%, #D6A43E 100%)';

const GOLD_BEZEL_BG =
  'linear-gradient(135deg, #FFF0B6 0%, #D9A73F 25%, #8A5E14 50%, #F4D57C 76%, #A6741D 100%)';

interface GoldenPageSurfaceProps {
  item: GoldenDetailItem;
  interactive: boolean;
  onListen?: () => void;
  onClose?: () => void;
  onEnquireItem?: (topic: string, itemRef: string) => void;
}

/**
 * Renders the complete Golden Folio Page (outer bezel, brushed gold foil, full static
 * uncropped photograph, specs, highlights, crumb science insight, and CTAs).
 * Reused identically by all 4 assembling pieces AND the final unified interactive page
 * so the picture and content physically split across the 4 pieces, fly together, and join seamlessly.
 */
function GoldenPageSurface({
  item,
  interactive,
  onListen,
  onClose,
  onEnquireItem,
}: GoldenPageSurfaceProps) {
  return (
    <div
      className="rounded-[2rem] p-2 sm:p-2.5"
      style={{ background: GOLD_BEZEL_BG }}
    >
      {/* FULL GOLDEN METALLIC PAGE SURFACE */}
      <div
        className="relative rounded-[1.55rem] border border-[#6E470C]/45 text-[#1B0A0C] overflow-hidden"
        style={{ background: GOLD_FOIL_BG }}
      >
        {/* Luminous Gold-Leaf Specular Sheen & Brushed Foil Finish */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 14% 12%, rgba(255,248,214,0.52) 0%, rgba(255,248,214,0) 44%),
              radial-gradient(circle at 86% 88%, rgba(255,243,196,0.44) 0%, rgba(255,243,196,0) 46%),
              repeating-linear-gradient(115deg, rgba(255,250,224,0.06) 0px, rgba(255,250,224,0.06) 2px, transparent 2px, transparent 7px)
            `,
          }}
        />

        {/* Subtle Inner Ornamental Gold Filigree Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] border border-[#734A0E]/25"
        />

        {/* Realistic Center Book Spine Crease on Desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-12 bg-gradient-to-r from-transparent via-[#6E450B]/24 to-transparent"
        />

        {/* Top Full-Gold Header Strip */}
        <div className="relative z-10 px-6 sm:px-8 pt-6 pb-4 border-b border-[#6E470C]/30 flex flex-wrap items-center justify-between gap-4 bg-[#B88322]/22">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#5C121D] text-[#F9E39D] border border-[#FCE7A4]/50 flex items-center justify-center shadow-md">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <p className="text-[10px] font-mono font-bold tracking-[0.22em] uppercase text-[#4B2C05]">
                Crumb Theory · Golden Folio Page
              </p>
              <p className="text-xs font-bold text-[#5C121D]">{item.kicker}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={interactive ? onListen : undefined}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full bg-[#FCE9AF]/70 border border-[#6E470C]/45 text-[#2C1604] hover:bg-[#FFF0BE]/90 transition-colors cursor-pointer shadow-sm"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#5C121D]" />
              <span>Listen</span>
            </button>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={interactive ? onClose : undefined}
              aria-label={interactive ? 'Close golden detail page' : undefined}
              className="w-9 h-9 rounded-full bg-[#5C121D] text-[#FCE9AF] border border-[#FCE7A4]/40 hover:bg-[#440C15] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two-Page Open Full-Gold Folio Body */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10">
          {/* LEFT GOLDEN PAGE: Complete Static Full Picture + Key Specs */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {item.image && (
                <div className="relative rounded-2xl p-2 bg-gradient-to-br from-[#6E470C] via-[#A97822] to-[#4A2D05] shadow-[0_20px_40px_-14px_rgba(45,24,6,0.55)]">
                  <div className="rounded-xl bg-[#FAF6F0] p-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.image}
                      alt={interactive ? item.title : ''}
                      loading="eager"
                      decoding="sync"
                      referrerPolicy="no-referrer"
                      className="block w-full h-auto max-h-[380px] object-contain rounded-lg"
                    />
                  </div>
                </div>
              )}

              {/* Embossed Gold Specs Plate */}
              <div className="rounded-2xl bg-[#FBE5A0]/52 border border-[#6E470C]/35 p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,248,214,0.65)]">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#6E470C]/25">
                  <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#4B2C05] font-bold">
                    Edition / Spec
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[#5C121D] tabular-nums">
                    {item.priceOrMetric}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-3">
                  {item.specs.map((spec) => (
                    <div key={spec.label} className="space-y-0.5">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4E2F06]">
                        {spec.label}
                      </dt>
                      <dd className="text-xs font-bold text-[#1B0A0C]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-[11px] font-serif italic font-semibold text-[#472A05]">
              <Sparkles className="w-3.5 h-3.5 text-[#5C121D]" />
              <span>Crumb Theory · Where Baking Meets Knowledge</span>
            </div>
          </div>

          {/* RIGHT GOLDEN PAGE: Editorial Details, Highlights & Direct Enquiry CTA */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <h2
                  id={interactive ? 'golden-page-title' : undefined}
                  className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0A0C] leading-tight"
                >
                  {item.title}
                </h2>
                <p className="mt-1.5 font-serif italic font-semibold text-sm sm:text-base text-[#5C121D]">
                  {item.subtitle}
                </p>
              </div>

              <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-[#210D0F]">
                {item.description}
              </p>

              {item.highlights.length > 0 && (
                <div className="rounded-2xl bg-[#FBE5A0]/52 border border-[#6E470C]/35 p-4 sm:p-5 space-y-2.5 shadow-[inset_0_1px_0_rgba(255,248,214,0.65)]">
                  <h3 className="text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-[#4B2C05]">
                    Inside This Golden Page
                  </h3>
                  <ul className="space-y-2">
                    {item.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#1B0A0C]"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-[#5C121D] text-[#FCE8A8] flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {item.scienceNote && (
                <div className="rounded-2xl bg-[#5C121D]/14 border border-[#5C121D]/35 p-4 space-y-1.5 shadow-[inset_0_1px_0_rgba(255,244,205,0.35)]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#5C121D]">
                    <FlaskConical className="w-3.5 h-3.5 text-[#5C121D]" />
                    <span>Crumb Science Insight</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed font-medium text-[#1B0A0C]">
                    {item.scienceNote}
                  </p>
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#6E470C]/30 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={
                  interactive && onEnquireItem
                    ? () => onEnquireItem(item.enquiryTopic, item.title)
                    : undefined
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-[#FCE9AF] bg-[#5C121D] hover:bg-[#440C15] border border-[#FCE7A4]/35 rounded-full shadow-[0_14px_28px_-12px_rgba(45,10,16,0.68)] transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4 text-[#F3D176]" />
                <span>Send Enquiry About This →</span>
              </button>

              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={interactive ? onClose : undefined}
                className="px-4 py-2.5 text-xs font-bold text-[#2C1604] bg-[#FCE9AF]/70 border border-[#6E470C]/45 hover:bg-[#FFF0BE]/90 rounded-full transition-colors cursor-pointer"
              >
                Close Folio
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FOUR_PIECES = [
  {
    id: 'tl',
    animClass: 'animate-golden-quad-tl',
    // Top-left quadrant: carries upper half of the full picture & top-left header
    clipPath: 'inset(0% 49.85% 49.85% 0% round 2rem 0 0 0)',
  },
  {
    id: 'tr',
    animClass: 'animate-golden-quad-tr',
    // Top-right quadrant: carries title, description, top controls
    clipPath: 'inset(0% 0% 49.85% 49.85% round 0 2rem 0 0)',
  },
  {
    id: 'bl',
    animClass: 'animate-golden-quad-bl',
    // Bottom-left quadrant: carries lower half of the full picture & specs plate
    clipPath: 'inset(49.85% 49.85% 0% 0% round 0 0 0 2rem)',
  },
  {
    id: 'br',
    animClass: 'animate-golden-quad-br',
    // Bottom-right quadrant: carries highlights, crumb science insight & CTA
    clipPath: 'inset(49.85% 0% 0% 49.85% round 0 0 2rem 0)',
  },
] as const;

/**
 * Full Golden Folio Detail Page with Real 4-Piece Picture-Included Assembly:
 * - Splits the ACTUAL Golden Page (including its full uncropped photograph) into 4 separate pieces
 *   (Top-Left, Top-Right, Bottom-Left, Bottom-Right) that fly together toward the middle,
 *   join seamlessly with a golden seam flash, and hand off pixel-perfectly to the live interactive page.
 * - Once joined, the photograph remains completely static and uncropped.
 */
export function GoldenDetailPageModal({
  item,
  onClose,
  onEnquireItem,
}: GoldenDetailPageModalProps) {
  const [joinedItemId, setJoinedItemId] = useState<string | null>(null);
  const [finishedItemId, setFinishedItemId] = useState<string | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const itemId = item?.id ?? null;
  const isJoined = Boolean(itemId && joinedItemId === itemId);
  const showFourPieces = Boolean(itemId && finishedItemId !== itemId);

  useEffect(() => {
    if (!itemId) {
      setJoinedItemId(null);
      setFinishedItemId(null);
      return;
    }

    // At 880ms all 4 pieces have landed at (0,0,0) — reveal the live interactive Golden Page underneath
    const joinTimer = window.setTimeout(() => {
      setJoinedItemId(itemId);
    }, 880);

    // At 1120ms the seam flash completes — remove the 4 assembly overlay clones cleanly
    const finishPiecesTimer = window.setTimeout(() => {
      setFinishedItemId(itemId);
    }, 1120);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(joinTimer);
      window.clearTimeout(finishPiecesTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [itemId]);

  const handleListen = () => {
    if (!item) return;
    const speech =
      item.voiceScript ||
      `${item.title}. ${item.subtitle}. ${item.description}`;
    voiceNarrator.speak(speech, undefined, item.title);
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="golden-page-title"
        >
          {/* Warm Velvet-Gold Backdrop strictly behind foreground at z-0 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 z-0 bg-[#180A0C]/82 backdrop-blur-md"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(212,163,66,0.22) 0%, rgba(24,10,12,0.88) 68%)',
            }}
          />

          {/* Scrollable Foreground Stage strictly above backdrop at z-10 */}
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
            className="relative z-10 h-full w-full overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center"
          >
            {/* Modal Stage: 4 Real Clipped Pieces (With Picture Inside) Converge & Join in the Middle */}
            <div className="relative w-full max-w-4xl my-auto">
              {/* ============================================================= */}
              {/* 4 REAL GOLDEN PAGE PIECES (PICTURE + CONTENT) FLYING TOGETHER */}
              {/* ============================================================= */}
              {showFourPieces && (
                <div
                  key={`quads-${item.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30"
                >
                  {FOUR_PIECES.map((piece) => (
                    <div
                      key={piece.id}
                      className={`${piece.animClass} absolute inset-0`}
                      style={{
                        filter: 'drop-shadow(0 24px 38px rgba(12, 4, 6, 0.78))',
                      }}
                    >
                      <div
                        className="w-full h-full"
                        style={{
                          clipPath: piece.clipPath,
                          WebkitClipPath: piece.clipPath,
                        }}
                      >
                        <GoldenPageSurface item={item} interactive={false} />
                      </div>
                    </div>
                  ))}

                  {/* Warm Golden Seam Flash right as all 4 pieces meet and fuse in the middle */}
                  <div className="animate-golden-seam-flash pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-[4px] bg-gradient-to-r from-transparent via-[#FFF9DC] to-transparent shadow-[0_0_28px_6px_rgba(255,244,194,0.92)]" />
                    <div className="absolute h-full w-[4px] bg-gradient-to-b from-transparent via-[#FFF9DC] to-transparent shadow-[0_0_28px_6px_rgba(255,244,194,0.92)]" />
                  </div>
                </div>
              )}

              {/* ============================================================= */}
              {/* LIVE INTERACTIVE UNIFIED GOLDEN FOLIO PAGE                    */}
              {/* ============================================================= */}
              <div
                className={`relative z-10 w-full rounded-[2rem] shadow-[0_42px_110px_-18px_rgba(14,5,7,0.82)] ${
                  isJoined
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
                }`}
              >
                <GoldenPageSurface
                  item={item}
                  interactive
                  onListen={handleListen}
                  onClose={onClose}
                  onEnquireItem={onEnquireItem}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
