import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Pause,
  Play,
  Square,
  VolumeX,
} from 'lucide-react';
import {
  CRISP_SECTION_SCRIPTS,
  VoiceState,
  voiceNarrator,
} from '../utils/voiceNarrator';

interface PastryGuideMascotProps {
  activeSection: string;
  onNavigateSection: (id: string) => void;
}

const SECTION_PROMPTS: Record<
  string,
  { badge: string; line: string; pointDir: 'left' | 'up' | 'right'; nextId: string; nextLabel: string }
> = {
  top: {
    badge: '3D Cream-Drip Cake',
    line: 'Drag our 3D cake on its porcelain stand to inspect every side, or click to slice!',
    pointDir: 'up',
    nextId: 'break-crumb',
    nextLabel: 'Break Crumb',
  },
  'break-crumb': {
    badge: 'Inside Every Crumb',
    line: 'Pull the break slider to split our golden loaf & watch golden crumbs fall!',
    pointDir: 'left',
    nextId: 'collections',
    nextLabel: 'See Cakes',
  },
  collections: {
    badge: '4 Eggless Signatures',
    line: 'Click any cake card to cut it open & scale gram weights live!',
    pointDir: 'left',
    nextId: 'ebook',
    nextLabel: '3D Books',
  },
  ebook: {
    badge: '3D Opening Books',
    line: 'Hover or click any hardcover book to swing it open 135° & flip pages!',
    pointDir: 'left',
    nextId: 'science',
    nextLabel: 'Baking Science',
  },
  science: {
    badge: 'Baking Lab',
    line: 'Explore the 4 science pillars & join our Online or Offline workshop waitlist.',
    pointDir: 'up',
    nextId: 'faq',
    nextLabel: 'Read FAQ',
  },
  faq: {
    badge: 'Quick Answers',
    line: 'Learn about WhatsApp PDF delivery, eggless gram weights, and live classes.',
    pointDir: 'left',
    nextId: 'community',
    nextLabel: 'Join Hub',
  },
  community: {
    badge: 'Official Community',
    line: 'Join our Free Baking Class & Cooking Groups on WhatsApp!',
    pointDir: 'left',
    nextId: 'top',
    nextLabel: 'Back to Top',
  },
};

const TOUR_ORDER = [
  'top',
  'break-crumb',
  'collections',
  'ebook',
  'science',
  'faq',
  'community',
] as const;

/**
 * Floating Bottom-Right "Voice Guide" Pill Player + Animated Pastry Chef Companion:
 * - Powered by native window.speechSynthesis with warm female narrator voice
 * - Animated soundwave bars, Play / Pause toggle, Stop, and Guided Voice Tour
 * - Moves gently per section with pointing gloved hand & walking shoes
 */
export function PastryGuideMascot({
  activeSection,
  onNavigateSection,
}: PastryGuideMascotProps) {
  const [voiceState, setVoiceState] = useState<VoiceState>(() =>
    voiceNarrator.getState()
  );
  const [expanded, setExpanded] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [isWalking, setIsWalking] = useState(false);

  useEffect(() => {
    return voiceNarrator.subscribe(setVoiceState);
  }, []);

  useEffect(() => {
    setIsWalking(true);
    const t = window.setTimeout(() => setIsWalking(false), 1100);
    return () => window.clearTimeout(t);
  }, [activeSection]);

  const currentPrompt = SECTION_PROMPTS[activeSection] || SECTION_PROMPTS.top;
  const isActivelyPlaying = voiceState.speaking && !voiceState.paused;

  const handleTogglePlayPause = () => {
    const script =
      CRISP_SECTION_SCRIPTS[activeSection] || CRISP_SECTION_SCRIPTS.top;
    voiceNarrator.togglePlayPause(script, currentPrompt.badge);
  };

  const startGuidedTour = () => {
    if (tourActive) {
      setTourActive(false);
      voiceNarrator.stop();
      return;
    }
    setTourActive(true);
    setExpanded(true);
    let idx = 0;

    const runStep = () => {
      if (idx >= TOUR_ORDER.length) {
        setTourActive(false);
        return;
      }
      const secId = TOUR_ORDER[idx];
      onNavigateSection(secId);
      const script = CRISP_SECTION_SCRIPTS[secId];
      const badge = SECTION_PROMPTS[secId]?.badge || 'Crumb Theory Tour';
      idx += 1;
      voiceNarrator.speak(
        script,
        () => {
          setTourActive((stillActive) => {
            if (stillActive && idx < TOUR_ORDER.length) {
              window.setTimeout(runStep, 450);
            } else if (idx >= TOUR_ORDER.length) {
              return false;
            }
            return stillActive;
          });
        },
        badge
      );
    };

    runStep();
  };

  return (
    <aside
      aria-label="Crumb Theory Floating Voice Guide Player"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5 pointer-events-none"
    >
      {/* Expandable Crisp Tip & Tour Card above the Floating Voice Guide Pill */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-[285px] sm:w-[312px] rounded-2xl glass-panel p-4 shadow-[0_24px_50px_-16px_rgba(36,19,21,0.3)] border border-[#C59B43]/40"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6E1E2A]">
                <Headphones className="w-3.5 h-3.5 text-[#C59B43]" />
                <span>
                  {voiceState.speaking ? voiceState.currentLabel : currentPrompt.badge}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse Voice Guide details"
                className="p-1 rounded-full text-[#5B4245] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#241315] font-medium">
              {voiceState.speaking ? voiceState.currentText : currentPrompt.line}
            </p>

            <div className="mt-3 pt-2.5 border-t border-[#6E1E2A]/10 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={startGuidedTour}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
                  tourActive
                    ? 'bg-[#C59B43]/20 text-[#6E1E2A] border-[#C59B43]'
                    : 'bg-[#FAF6F0] text-[#6E1E2A] border-[#6E1E2A]/25 hover:bg-[#F3ECE1]'
                }`}
              >
                {tourActive ? (
                  <>
                    <VolumeX className="w-3 h-3" />
                    <span>End Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Guided Voice Tour</span>
                  </>
                )}
              </button>

              {voiceState.speaking && (
                <button
                  type="button"
                  onClick={() => {
                    setTourActive(false);
                    voiceNarrator.stop();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-full bg-[#241315] text-[#FAF6F0] hover:bg-[#3A2225] transition-colors cursor-pointer"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                  <span>Stop</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigateSection(currentPrompt.nextId)}
                className="ml-auto text-[11px] font-semibold text-[#6E1E2A] hover:underline cursor-pointer whitespace-nowrap"
              >
                {currentPrompt.nextLabel} →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING "VOICE GUIDE" PILL PLAYER + ANIMATED PASTRY CHARACTER */}
      <div className="pointer-events-auto flex items-center gap-2">
        {/* Compact Luxury Pill Player with Play/Pause & Animated Soundwave Bars */}
        <div className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-[#FAF6F0]/95 backdrop-blur-xl border border-[#C59B43]/55 shadow-[0_18px_40px_-14px_rgba(36,19,21,0.34)]">
          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={
              isActivelyPlaying ? 'Pause Voice Guide' : 'Play Voice Guide narration'
            }
            className="w-9 h-9 rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] flex items-center justify-center shadow-sm transition-transform hover:scale-105 cursor-pointer shrink-0"
          >
            {isActivelyPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-2.5 text-left cursor-pointer pr-1"
          >
            <div>
              <div className="text-[11px] font-semibold text-[#241315] leading-tight">
                Voice Guide
              </div>
              <div className="text-[10px] text-[#6E1E2A] font-medium leading-tight">
                {isActivelyPlaying
                  ? 'Speaking...'
                  : voiceState.paused
                  ? 'Paused'
                  : currentPrompt.badge}
              </div>
            </div>

            {/* Animated Soundwave Bars */}
            <div
              className="flex items-end gap-[2.5px] h-4 w-6"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4].map((bar) => (
                <motion.span
                  key={bar}
                  animate={
                    isActivelyPlaying
                      ? { scaleY: [0.28, 1, 0.38, 0.85, 0.28] }
                      : { scaleY: 0.28 }
                  }
                  transition={
                    isActivelyPlaying
                      ? {
                          duration: 0.72,
                          repeat: Infinity,
                          delay: bar * 0.1,
                          ease: 'easeInOut',
                        }
                      : { duration: 0.2 }
                  }
                  className="w-[3px] h-full rounded-full bg-[#C59B43] origin-bottom"
                />
              ))}
            </div>

            {expanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#5B4245]" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-[#5B4245]" />
            )}
          </button>
        </div>

        {/* Animated Sweet Pastry Chef Mascot with Walking Shoes & Pointing Hand */}
        <motion.button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label="Toggle Crumb Theory Pastry Chef Companion"
          animate={{
            y: isWalking ? [0, -7, 0, -5, 0] : [0, -4, 0],
            rotate: isWalking ? [-3, 3, -2, 2, 0] : [-1.5, 1.5, -1.5],
          }}
          transition={{
            duration: isWalking ? 0.85 : 3.2,
            repeat: isWalking ? 1 : Infinity,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="hidden sm:flex relative w-14 h-16 items-center justify-center cursor-pointer"
        >
          <svg
            viewBox="0 0 120 138"
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(36,19,21,0.22)]"
            fill="none"
          >
            <ellipse cx="62" cy="131" rx="24" ry="4.5" fill="#241315" opacity="0.16" />
            <motion.g
              animate={isWalking ? { rotate: [-16, 16, -16] } : { rotate: [-3, 3, -3] }}
              transition={{ duration: isWalking ? 0.4 : 2.6, repeat: Infinity }}
              style={{ transformOrigin: '52px 102px' }}
            >
              <path d="M52 102 C51 112, 48 119, 47 123" stroke="#5B3A29" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="44" cy="125" rx="8" ry="4.5" fill="#6E1E2A" />
            </motion.g>
            <motion.g
              animate={isWalking ? { rotate: [16, -16, 16] } : { rotate: [3, -3, 3] }}
              transition={{ duration: isWalking ? 0.4 : 2.6, repeat: Infinity }}
              style={{ transformOrigin: '72px 102px' }}
            >
              <path d="M72 102 C73 112, 76 119, 77 123" stroke="#5B3A29" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="80" cy="125" rx="8" ry="4.5" fill="#6E1E2A" />
            </motion.g>
            <motion.g
              animate={{ rotate: [-10, 8, -10] }}
              transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '36px 76px' }}
            >
              <path d="M36 76 C24 72, 16 66, 11 58" stroke="#5B3A29" strokeWidth="5" strokeLinecap="round" />
              <circle cx="10" cy="56" r="5.5" fill="#FAF6F0" stroke="#6E1E2A" strokeWidth="1.4" />
            </motion.g>
            <motion.g
              animate={isActivelyPlaying ? { rotate: [-20, 14, -20] } : { rotate: [-6, 10, -6] }}
              transition={{ duration: isActivelyPlaying ? 0.6 : 2.1, repeat: Infinity }}
              style={{ transformOrigin: '88px 76px' }}
            >
              <path d="M88 76 C99 71, 106 62, 108 52" stroke="#5B3A29" strokeWidth="5" strokeLinecap="round" />
              <circle cx="108" cy="50" r="5.5" fill="#FAF6F0" stroke="#6E1E2A" strokeWidth="1.4" />
            </motion.g>
            <path d="M36 74 L43 104 C44 108, 80 108, 81 104 L88 74 Z" fill="#6E1E2A" stroke="#4D121B" strokeWidth="1.5" />
            <rect x="52" y="83" width="20" height="15" rx="4" fill="#FAF6F0" />
            <text x="62" y="93.5" textAnchor="middle" fill="#6E1E2A" fontSize="8.5" fontFamily="'Playfair Display', serif" fontWeight="700">
              CT
            </text>
            <path d="M31 74 C29 58, 42 46, 62 46 C82 46, 95 58, 93 74 C93 80, 82 81, 62 81 C42 81, 31 80, 31 74 Z" fill="#FAF3E6" stroke="#DFCDB4" strokeWidth="1.6" />
            <path d="M36 56 C44 42, 80 42, 88 56 C86 62, 80 56, 76 62 C72 67, 67 57, 62 63 C57 68, 52 57, 46 61 C41 64, 37 59, 36 56 Z" fill="#4A1B14" />
            <path d="M46 44 C41 34, 48 25, 56 28 C59 20, 71 21, 73 29 C81 27, 85 36, 79 44 Z" fill="#FFFFFF" stroke="#6E1E2A" strokeWidth="1.4" />
            <circle cx="52" cy="67" r="3.4" fill="#241315" />
            <circle cx="72" cy="67" r="3.4" fill="#241315" />
            {isActivelyPlaying ? (
              <motion.ellipse
                cx="62"
                cy="73.5"
                rx="4.2"
                ry="3.2"
                fill="#6E1E2A"
                animate={{ ry: [1.6, 3.6, 1.8] }}
                transition={{ duration: 0.28, repeat: Infinity }}
              />
            ) : (
              <path d="M57 72.5 Q62 77.5 67 72.5" stroke="#241315" strokeWidth="2" strokeLinecap="round" fill="none" />
            )}
          </svg>
        </motion.button>
      </div>
    </aside>
  );
}
