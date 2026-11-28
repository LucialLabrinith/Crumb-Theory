import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Flame, Scale, Scissors } from 'lucide-react';
import {
  PATISSERIE_SHOWCASE_ITEMS,
  RECIPES,
  RecipeItem,
} from '../data/crumbTheoryData';
import type { GoldenDetailItem } from '../types/storefront';
import { Tilt3DCard } from './Tilt3DCard';

interface CollectionsSectionProps {
  onSelectRecipe: (recipe: RecipeItem) => void;
  onOpenGoldenDetail: (item: GoldenDetailItem) => void;
}

type FilterOption = 'All' | 'Basque Cheesecake' | 'Tea Cake Collection';

export function CollectionsSection({
  onSelectRecipe,
  onOpenGoldenDetail,
}: CollectionsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');

  const filteredRecipes =
    activeFilter === 'All'
      ? RECIPES
      : RECIPES.filter((r) => r.collection === activeFilter);

  const openPastryGoldenPage = (item: (typeof PATISSERIE_SHOWCASE_ITEMS)[number]) => {
    onOpenGoldenDetail({
      id: `golden-${item.id}`,
      kicker: item.category,
      title: item.title,
      subtitle: 'Signature Eggless Crumb Theory Studio Creation',
      image: item.image,
      imageFit: 'contain',
      priceOrMetric: item.priceTag,
      specs: [
        { label: 'Bake Spec', value: item.bakeSpec },
        { label: 'Dietary', value: '100% Eggless' },
        { label: 'Format', value: 'Step-by-Step PDF & Class' },
        { label: 'Delivery', value: 'WhatsApp / Studio' },
      ],
      description: item.description,
      highlights: [
        'Exact gram-measured formulation with hydration ratios',
        'Oven temperature curve & visual doneness cues',
        'Storage, shelf-life & bakery presentation tips',
        'Direct Q&A support with the Crumb Theory founder',
      ],
      scienceNote:
        'Every Crumb Theory patisserie formula balances fat lamination, starch gelatinization, and sugar crystallization for salon-grade eggless texture.',
      voiceScript: `${item.title}. ${item.description}. Technical spec: ${item.bakeSpec}.`,
      enquiryTopic: 'Digital eBook Purchase',
    });
  };

  const openRecipeGoldenPage = (recipe: RecipeItem) => {
    onOpenGoldenDetail({
      id: `golden-${recipe.id}`,
      kicker: recipe.collectionLabel,
      title: recipe.title,
      subtitle: recipe.subtitle,
      image: recipe.image,
      imageFit: 'cover',
      priceOrMetric: `${recipe.bakeTemp} · ${recipe.bakeTime}`,
      specs: [
        { label: 'Pan Size', value: recipe.panSize },
        { label: 'Yield', value: recipe.baseYield },
        { label: 'Oven Temp', value: recipe.bakeTemp },
        { label: 'Bake Time', value: recipe.bakeTime },
      ],
      description: recipe.description,
      highlights: recipe.ingredients
        .slice(0, 5)
        .map((ing) => `${ing.name} — ${ing.amount}${ing.unit}`),
      scienceNote: `${recipe.scienceNoteTitle}: ${recipe.scienceNote}`,
      voiceScript: `${recipe.title}. ${recipe.subtitle}. Bake at ${recipe.bakeTemp} for ${recipe.bakeTime}. ${recipe.scienceNote}`,
      enquiryTopic: 'Eggless Recipe / Baking Science Query',
    });
  };

  return (
    <section
      id="collections"
      className="relative py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-transparent via-[#F7F1E8]/55 to-transparent overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* =================================================================== */}
        {/* PART 1: OUR BAKERY CREATIONS — REAL STUDIO PHOTOGRAPHY SHOWCASE     */}
        {/* =================================================================== */}
        <div className="space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-2xl mx-auto space-y-2.5 rounded-3xl bg-[#FAF6F0]/92 px-6 py-5"
          >
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
              Signature Patisserie · Real Studio Craft
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-[-0.015em] text-[#1D0D0F] leading-[1.12] text-balance">
              Our Bakery Creations
            </h2>
            <p className="text-sm sm:text-base text-[#3A2226] leading-relaxed">
              Explore our flaky French butter croissants, Parisian macarons, and
              chocolate-drip cupcakes—hover for a smooth studio lift or open their Golden
              Folio Page for full bake specs.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {PATISSERIE_SHOWCASE_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Tilt3DCard maxTilt={5} className="rounded-[1.85rem]">
                  <div className="group h-full rounded-[1.85rem] bg-[#FAF6F0]/96 border border-[#6E1E2A]/14 shadow-[0_18px_45px_-26px_rgba(36,19,21,0.22)] p-6 flex flex-col justify-between transition-all duration-300 hover:border-[#C59B43]/65">
                    {/* Crisp Real Studio Photography Stage */}
                    <button
                      type="button"
                      onClick={() => openPastryGoldenPage(item)}
                      aria-label={`Open Golden Folio Page for ${item.title}`}
                      className="relative w-full h-[270px] rounded-2xl bg-[#F7ECDC] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </button>

                    {/* Clean Editorial Product Details */}
                    <div className="mt-5 space-y-2 text-left">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold tracking-[0.1em] uppercase text-[#6E1E2A]">
                          {item.category}
                        </span>
                        <span className="font-mono font-semibold text-[#241315] tabular-nums">
                          {item.priceTag}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl font-semibold text-[#1D0D0F] leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-sm text-[#3A2226] leading-relaxed">
                        {item.description}
                      </p>

                      <div className="pt-3 border-t border-[#6E1E2A]/10 flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#3A2226] tabular-nums">
                          {item.bakeSpec}
                        </span>

                        <button
                          type="button"
                          onClick={() => openPastryGoldenPage(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] font-semibold text-[11px] shadow-sm hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Golden Page</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>

        {/* =================================================================== */}
        {/* PART 2: INTERACTIVE CAKE FORMULAS & GRAM SCALERS                    */}
        {/* =================================================================== */}
        <div className="pt-10 border-t border-[#6E1E2A]/12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl rounded-3xl bg-[#FAF6F0]/92 px-6 py-4"
            >
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
                Signature Eggless Curriculum · Gram-Precision Formulas
              </p>
              <h3 className="mt-2 font-serif text-2xl sm:text-3xl lg:text-[2.2rem] font-semibold tracking-[-0.015em] text-[#1D0D0F] leading-[1.15] text-balance">
                Interactive Cake Formulas &amp; Gram Scalers
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[#3A2226] leading-relaxed">
                Explore each signature eggless bake, open its Golden Detail Page for crumb
                science notes, or slice into the interactive scaler to calculate exact gram
                weights from 0.5x to 2x.
              </p>
            </motion.div>

            <div
              role="tablist"
              aria-label="Filter recipe collections"
              className="inline-flex items-center p-1 rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/14 self-start md:self-auto"
            >
              {(['All', 'Basque Cheesecake', 'Tea Cake Collection'] as FilterOption[]).map(
                (tab) => {
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(tab)}
                      className={`px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] ${
                        isActive
                          ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                          : 'text-[#3A2226] hover:text-[#1D0D0F]'
                      }`}
                    >
                      {tab === 'All' ? 'All Creations' : tab}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredRecipes.map((recipe, idx) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.58,
                  delay: idx * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Tilt3DCard maxTilt={5} className="rounded-[1.75rem]">
                  <div className="group h-full flex flex-col rounded-[1.75rem] bg-[#FAF6F0]/96 border border-[#6E1E2A]/14 shadow-[0_18px_40px_-24px_rgba(36,19,21,0.22)] overflow-hidden transition-all duration-300 hover:border-[#C59B43]/65">
                    {/* Clean Edge-to-Edge Real Food Photography */}
                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      aria-label={`Open recipe and gram scaler for ${recipe.title}`}
                      className="relative h-[225px] w-full overflow-hidden bg-[#F5EFE6] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6E1E2A]"
                    >
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </button>

                    {/* Card Body */}
                    <div className="flex flex-col flex-1 p-5 sm:p-6">
                      <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6E1E2A]">
                        {recipe.collectionLabel}
                      </div>

                      <h3 className="mt-2 font-serif text-xl font-semibold text-[#1D0D0F] leading-snug">
                        {recipe.title}
                      </h3>

                      <p className="mt-1.5 text-xs font-medium italic text-[#6E1E2A]/85">
                        {recipe.subtitle}
                      </p>

                      <p className="mt-3 text-sm text-[#3A2226] leading-relaxed flex-1">
                        {recipe.description}
                      </p>

                      <div className="mt-4 pt-3 border-t border-[#6E1E2A]/10 flex items-center gap-2.5 text-xs font-mono text-[#3A2226] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#C59B43]" />
                          {recipe.bakeTemp}
                        </span>
                        <span aria-hidden="true" className="text-[#6E1E2A]/25">
                          /
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Scale className="w-3.5 h-3.5 text-[#6E1E2A]" />
                          0.5x–2x
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openRecipeGoldenPage(recipe)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] text-[11px] font-semibold shadow-sm hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Golden Page</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectRecipe(recipe)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Scissors className="w-3.5 h-3.5" />
                          <span>Slice</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
