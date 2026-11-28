import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  FlaskConical,
  Scale,
  Volume2,
  X,
} from 'lucide-react';
import { OFFICIAL_LINKS, RecipeItem } from '../data/crumbTheoryData';
import { RealCakeId, RealFloatingCakeStage } from './RealFloatingCakeStage';
import { voiceNarrator } from '../utils/voiceNarrator';

interface RecipeModalProps {
  recipe: RecipeItem | null;
  onClose: () => void;
}

const SCALES = [0.5, 1, 2] as const;
type BatchScale = (typeof SCALES)[number];

function formatAmount(baseAmount: number, scale: BatchScale): string {
  const scaled = baseAmount * scale;
  if (Number.isInteger(scaled)) return String(scaled);
  return scaled.toFixed(1).replace(/\.0$/, '');
}

export function RecipeModal({ recipe, onClose }: RecipeModalProps) {
  const [scale, setScale] = useState<BatchScale>(1);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setScale(1);
    setCheckedItems({});
    setCopied(false);
  }, [recipe?.id]);

  useEffect(() => {
    if (!recipe) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [recipe, onClose]);

  const toggleIngredient = (name: string) => {
    setCheckedItems((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleCopyIngredients = async () => {
    if (!recipe) return;
    const header = `${recipe.title} (${scale}x Batch — CRUMB THEORY)\nOven: ${recipe.bakeTemp} · Bake: ${recipe.bakeTime}\n\nIngredients:\n`;
    const lines = recipe.ingredients
      .map(
        (ing) =>
          `• ${ing.name}: ${formatAmount(ing.amount, scale)}${ing.unit}${
            ing.note ? ` (${ing.note})` : ''
          }`
      )
      .join('\n');
    try {
      await navigator.clipboard.writeText(header + lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSpeakRecipe = () => {
    if (!recipe) return;
    const topIngs = recipe.ingredients
      .slice(0, 3)
      .map((i) => `${formatAmount(i.amount, scale)} ${i.unit} ${i.name}`)
      .join(', ');
    voiceNarrator.speak(
      `${recipe.title}, scaled to ${scale} x. Bake at ${recipe.bakeTemp} for ${recipe.bakeTime}. Key ingredients: ${topIngs}. Science note: ${recipe.scienceNoteTitle}.`,
      undefined,
      recipe.title
    );
  };

  const handleSpeakSteps = () => {
    if (!recipe) return;
    const stepsNarration = recipe.steps
      .map((st, idx) => `Step ${idx + 1}: ${st}`)
      .join(' ');
    voiceNarrator.speak(
      `Baking method for ${recipe.title}. ${stepsNarration}`,
      undefined,
      `${recipe.title} · Method`
    );
  };

  const scaledYieldLabel = (r: RecipeItem, s: BatchScale) => {
    if (s === 0.5) return `Half batch (${r.baseYield} ÷ 2)`;
    if (s === 2) return `Double batch (2 × ${r.panSize})`;
    return `${r.baseYield} (${r.panSize})`;
  };

  return (
    <AnimatePresence>
      {recipe && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#241315]/60 backdrop-blur-md"
          />

          {/* Glassmorphic Editorial Recipe Widget */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.94, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-[#FAF6F0]/98 border border-white/80 shadow-[0_40px_95px_-24px_rgba(36,19,21,0.5)]"
          >
            {/* Modal Header Bar */}
            <div className="px-6 sm:px-8 pt-6 pb-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#6E1E2A]/10">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#6E1E2A]">
                  {recipe.collectionLabel}
                </p>
                <h2
                  id="recipe-modal-title"
                  className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#241315] leading-tight"
                >
                  {recipe.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#5B4245] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#C59B43]" />
                    Oven {recipe.bakeTemp}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C59B43]" />
                    {recipe.bakeTime}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{scaledYieldLabel(recipe, scale)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSpeakRecipe}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D1] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C59B43]" />
                  <span>Speak Recipe Brief</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close recipe modal"
                  className="w-10 h-10 rounded-full bg-[#F3ECE1] text-[#241315] hover:bg-[#EAE0D1] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Photorealistic Interactive Auto-Slicing & Molten Cream Burst Cake Stage */}
            <div className="px-6 sm:px-8 pt-4 pb-2 bg-gradient-to-b from-[#F3ECE1]/55 to-transparent">
              <RealFloatingCakeStage
                cakeId={recipe.id as RealCakeId}
                autoSliceOnMount={true}
                compact={true}
                showRecipeButton={false}
              />
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-8">
              {/* Interactive Batch Scaler Control Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#6E1E2A]/12">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#241315]">
                    <Scale className="w-4 h-4 text-[#6E1E2A]" />
                    <span>Interactive Batch Scaler</span>
                  </div>
                  <p className="text-xs text-[#5B4245] mt-0.5">
                    Dynamically recalculates every weight in grams &amp; milliliters.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    role="group"
                    aria-label="Batch scale multiplier"
                    className="inline-flex items-center p-1 rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/15"
                  >
                    {SCALES.map((s) => {
                      const active = scale === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setScale(s)}
                          className={`px-4 py-1.5 text-xs font-mono font-semibold rounded-full transition-all duration-150 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] ${
                            active
                              ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                              : 'text-[#5B4245] hover:text-[#241315]'
                          }`}
                        >
                          {s}x
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyIngredients}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#6E1E2A] bg-[#F3ECE1] hover:bg-[#EAE0D1] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Weights</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Two-Column Formula & Method */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Ingredients Column */}
                <div className="lg:col-span-5">
                  <h3 className="font-serif text-xl font-semibold text-[#241315] mb-4">
                    Calibrated Ingredients
                  </h3>
                  <ul className="divide-y divide-[#6E1E2A]/10">
                    {recipe.ingredients.map((ing) => {
                      const checked = !!checkedItems[ing.name];
                      return (
                        <li key={ing.name} className="py-2.5">
                          <button
                            type="button"
                            onClick={() => toggleIngredient(ing.name)}
                            className="w-full flex items-start justify-between gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] rounded-lg px-1 py-0.5"
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                  checked
                                    ? 'bg-[#6E1E2A] border-[#6E1E2A] text-[#FAF6F0]'
                                    : 'border-[#6E1E2A]/35 group-hover:border-[#6E1E2A]'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <div>
                                <span
                                  className={`text-sm font-medium transition-colors ${
                                    checked
                                      ? 'line-through text-[#5B4245]/55'
                                      : 'text-[#241315]'
                                  }`}
                                >
                                  {ing.name}
                                </span>
                                {ing.note && (
                                  <p className="text-[11px] text-[#7B5A5E] mt-0.5">
                                    {ing.note}
                                  </p>
                                )}
                              </div>
                            </div>

                            <motion.span
                              key={`${ing.name}-${scale}`}
                              initial={{ opacity: 0.4, y: -3 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.18 }}
                              className="font-mono text-sm font-semibold text-[#6E1E2A] tabular-nums whitespace-nowrap shrink-0"
                            >
                              {formatAmount(ing.amount, scale)} {ing.unit}
                            </motion.span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Method Column */}
                <div className="lg:col-span-7">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h3 className="font-serif text-xl font-semibold text-[#241315]">
                      Step-by-Step Method
                    </h3>
                    <button
                      type="button"
                      onClick={handleSpeakSteps}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#C59B43]" />
                      <span>Read Steps Aloud</span>
                    </button>
                  </div>
                  <ol className="space-y-3.5">
                    {recipe.steps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3.5 text-sm leading-relaxed text-[#3E272A]"
                      >
                        <span className="font-mono text-xs font-semibold text-[#6E1E2A] pt-0.5 tabular-nums shrink-0">
                          {String(i + 1).padStart(2, '0')}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Crumb Science Note */}
              <div className="rounded-2xl bg-[#F3ECE1] border border-[#6E1E2A]/16 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#6E1E2A]">
                  <FlaskConical className="w-4 h-4 text-[#C59B43]" />
                  <span>Crumb Science Note · {recipe.scienceNoteTitle}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3E272A]">
                  {recipe.scienceNote}
                </p>
              </div>

              {/* Footer Action */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#5B4245]">
                  Have a question about oven temperature or ingredient swaps?
                </p>
                <a
                  href={OFFICIAL_LINKS.freeBakingClassGroup}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Ask in Free Baking Class Group</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
