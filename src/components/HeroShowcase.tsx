import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Volume2 } from 'lucide-react';
import { RotatingQualitySeal } from './CrumbTheorySeal';
import { RealFloatingCakeStage } from './RealFloatingCakeStage';
import { CRISP_SECTION_SCRIPTS, voiceNarrator } from '../utils/voiceNarrator';

interface HeroShowcaseProps {
  onOpenFeaturedRecipe: () => void;
  onNavigateSection: (sectionId: string) => void;
  announcement?: string;
}

export function HeroShowcase({
  onOpenFeaturedRecipe,
  onNavigateSection,
  announcement,
}: HeroShowcaseProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-transparent pt-8 pb-18 sm:pt-10 sm:pb-22 lg:pt-12 lg:pb-24"
    >
      {/* Subtle Ambient Champagne & Burgundy Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[780px] h-[640px] rounded-full opacity-65 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(243,236,225,0.95) 0%, rgba(197,155,67,0.16) 45%, rgba(250,246,240,0) 74%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Opening Headline with Crisp High-Contrast Cream Surface */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-4 rounded-3xl bg-[#FAF6F0]/92 backdrop-blur-[2px] px-5 py-4 sm:px-8 sm:py-5">
          {announcement && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F3ECE1] border border-[#C59B43]/50 text-[11px] sm:text-xs font-semibold text-[#6E1E2A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C59B43]" />
              <span>{announcement}</span>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]"
          >
            <span>Art &amp; Science of Baking</span>
            <span aria-hidden="true" className="text-[#C59B43]">
              •
            </span>
            <span className="text-[#3E272A]">Online &amp; Offline</span>
          </motion.div>

          {/* Line-by-Line Masked Editorial Headline Curtain Rise */}
          <h1 className="font-serif text-[clamp(2.5rem,5vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#1D0D0F] text-balance">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Where Baking Meets{' '}
                <span className="italic font-medium text-[#6E1E2A]">Knowledge</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl text-sm sm:text-base lg:text-lg leading-[1.65] text-[#3A2226]"
          >
            Master eggless tea cakes, burnt Basque cheesecakes, flaky croissants, and real
            baking science. Watch glossy dark chocolate pour and drip continuously over our
            blueberry cheesecake, or switch to molten chocolate flow and live slicing.
          </motion.p>
        </div>

        {/* CENTERPIECE: REAL PHOTOREALISTIC CHEESECAKE CHOCOLATE POUR STUDIO STAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-4xl mx-auto mt-4 sm:mt-6"
        >
          <div className="hidden lg:block absolute top-2 right-2 z-20 pointer-events-none">
            <RotatingQualitySeal className="!bg-[#FAF6F0]/95 shadow-md" />
          </div>

          <RealFloatingCakeStage
            cakeId="basque-cheesecake"
            allowCakeSwitch={true}
            onOpenRecipeWidget={onOpenFeaturedRecipe}
            showRecipeButton={true}
          />
        </motion.div>

        {/* Signature Pill Action Buttons + Voice Brief + Verified Social Proof */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col items-center space-y-6"
        >
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigateSection('recipe-library')}
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] rounded-full shadow-[0_18px_36px_-14px_rgba(110,30,42,0.62)] hover:bg-[#541520] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
            >
              <span>Explore Recipe Library</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('enquiry')}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#6E1E2A] bg-[#FAF6F0]/95 border border-[#6E1E2A]/45 rounded-full hover:bg-[#6E1E2A]/8 hover:border-[#6E1E2A] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Send Enquiry</span>
            </button>

            <button
              type="button"
              onClick={() => voiceNarrator.speak(CRISP_SECTION_SCRIPTS.top)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#241315] bg-[#FAF6F0]/95 border border-[#C59B43]/55 rounded-full hover:border-[#C59B43] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap cursor-pointer shadow-sm"
            >
              <Volume2 className="w-4 h-4 text-[#C59B43]" />
              <span>Listen Crisp Intro</span>
            </button>
          </div>

          <div className="px-6 py-3 rounded-full bg-[#FAF6F0]/92 border border-[#6E1E2A]/12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#3A2226]">
            <div>
              <span className="font-mono font-semibold text-[#241315] tabular-nums">
                7,316+
              </span>{' '}
              Bakers on{' '}
              <a
                href="https://www.instagram.com/crumb_theory.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#6E1E2A] font-semibold hover:underline"
              >
                @crumb_theory.in
              </a>
            </div>
            <span aria-hidden="true" className="text-[#C59B43]">
              ·
            </span>
            <div>
              <span className="font-mono font-semibold text-[#241315] tabular-nums">
                29+
              </span>{' '}
              Digital eBooks
            </div>
            <span aria-hidden="true" className="text-[#C59B43]">
              ·
            </span>
            <span className="font-semibold text-[#241315]">100% Eggless Science</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
