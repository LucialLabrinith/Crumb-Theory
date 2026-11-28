import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Instagram,
  LockOpen,
  MessageCircle,
  Pause,
  Play,
  RotateCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  CRUMB_EBOOKS,
  CrumbEbook,
  EBOOK_CATEGORIES,
  EbookCategory,
} from '../data/ebooksCatalog';
import {
  CARD_IMAGES,
  EBOOK_COVER_IMAGE,
  OFFICIAL_LINKS,
} from '../data/crumbTheoryData';
import { voiceNarrator } from '../utils/voiceNarrator';
import type { CustomEbookItem, GoldenDetailItem } from '../types/storefront';

interface EbookSectionProps {
  customEbooks?: CustomEbookItem[];
  onOpenGoldenDetail?: (item: GoldenDetailItem) => void;
}

type SortMode = 'newest' | 'price-asc' | 'price-desc' | 'title-asc';
type FeaturedTab = 'All Books' | 'Free Ebooks' | 'Eggless Tea Cakes' | 'Baking Science';

interface SignatureHardcoverBook {
  id: string;
  title: string;
  badge: string;
  subtitle: string;
  tabCategory: Exclude<FeaturedTab, 'All Books'>;
  coverImage: string;
  spineTitle: string;
  priceLabel: string;
  isFree?: boolean;
  voiceScript: string;
  pages: Array<{
    pageLabel: string;
    heading: string;
    formula: string;
    text: string;
    bullets: string[];
  }>;
}

const SIGNATURE_HARDCOVER_BOOKS: SignatureHardcoverBook[] = [
  {
    id: 'sig-basque',
    title: 'The Basque Cheesecake Collection',
    badge: 'Free Ebook',
    subtitle: 'Burnt Basque, Classic New York & Chocolate Basque',
    tabCategory: 'Free Ebooks',
    coverImage: '/assets/ebooks/cheesecake-collection.jpg',
    spineTitle: 'BASQUE CHEESECAKE COLLECTION',
    priceLabel: 'FREE PDF',
    isFree: true,
    voiceScript:
      'The Basque Cheesecake Collection is our complimentary eggless guide covering Burnt Basque, Classic New York, and Chocolate Basque cheesecakes with 220 degree caramelization science.',
    pages: [
      {
        pageLabel: 'Page 01 · Emulsion & Bake Curve',
        heading: 'Eggless Burnt Basque Core',
        formula: '340g Cream Cheese · 180g Cream · 220°C / 30m',
        text: 'Temper cream cheese to 22°C before low-shear paddling. High 220°C deck heat blisters the crown dark mahogany while starch-casein gelation keeps the core molten.',
        bullets: [
          'Burnt Basque Original (6-inch deep tin)',
          'Classic New York Water-Bath Formula',
          'Dark Couverture Chocolate Basque',
        ],
      },
      {
        pageLabel: 'Page 02 · Overnight Set & Slicing',
        heading: 'Patisserie-Clean Cuts',
        formula: 'Ambient Rest 2h · Cold Set 8–12h at 4°C',
        text: 'Never slice warm! Overnight chilling stabilizes the custard gel. Dip a thin blade in hot water and wipe dry between every single cut.',
        bullets: [
          'Pull at 68°C–70°C core jiggle',
          'Zero-crack gradual cooling protocol',
          'Serving temperature sweet spot: 14°C',
        ],
      },
    ],
  },
  {
    id: 'sig-teacake',
    title: 'The Tea Cake Collection',
    badge: 'Eggless · Tea Cakes',
    subtitle: 'Lemon, Chocolate Walnut & Cinnamon Apple Tea Cakes',
    tabCategory: 'Eggless Tea Cakes',
    coverImage: '/assets/ebooks/dry-cake-collection.jpg',
    spineTitle: 'THE TEA CAKE COLLECTION',
    priceLabel: '₹69 · PDF',
    voiceScript:
      'The Tea Cake Collection teaches eggless Lemon Tea Cake, Chocolate Walnut Tea Cake, Cinnamon Apple Tea Cake, and five classic dry loaves with 72-hour crumb tenderness.',
    pages: [
      {
        pageLabel: 'Page 01 · Citrus & Cocoa Crumb',
        heading: 'Eggless Loaf Architecture',
        formula: '180g Flour · 150g Thick Curd · 170°C / 40m',
        text: 'Rub fresh zest directly into caster sugar to release essential oils, and bloom Dutch cocoa in hot espresso so starch hydration locks in 3-day softness.',
        bullets: [
          'Lemon Tea Cake with translucent citrus icing',
          'Chocolate Walnut Tea Cake (55% couverture)',
          'Cinnamon Apple Streusel Tea Cake',
        ],
      },
      {
        pageLabel: 'Page 02 · Split-Dome Technique',
        heading: 'Artisanal Bakery Split',
        formula: 'Stop Folding at 18–20 J-Folds',
        text: 'Pipe a thin 3mm ribbon of cold butter straight down the center of your loaf batter before baking to guarantee a dramatic, even patisserie split dome.',
        bullets: [
          'Toss toasted walnuts in flour to prevent sinking',
          'Sauté orchard apples 4 mins to remove excess water',
          'Wrap at 40°C to trap internal steam moisture',
        ],
      },
    ],
  },
  {
    id: 'sig-science',
    title: 'The Science of Crumb & Oven Mastery',
    badge: 'Baking Science',
    subtitle: 'Baking Thermodynamics, Emulsification & Eggless Structure',
    tabCategory: 'Baking Science',
    coverImage: '/assets/ebooks/complete-baking-business-guide.jpg',
    spineTitle: 'SCIENCE OF CRUMB & OVEN',
    priceLabel: '₹199 · PDF',
    voiceScript:
      'The Science of Crumb and Oven Mastery explains oven thermodynamics, 21-degree fat-liquid emulsification, and eggless starch-acid leavening physics for predictable bakes.',
    pages: [
      {
        pageLabel: 'Page 01 · Oven Thermodynamics',
        heading: 'Radiant vs. Convection Heat',
        formula: 'Verify Deck ±2°C · Target pH 5.4–6.2',
        text: 'Home ovens swing up to 18°C around dial markings. Mapping your hot spots and pairing acidic dairy with calibrated soda replaces egg lift cleanly.',
        bullets: [
          'Analog thermometer calibration protocol',
          'Preventing gummy layers & center collapse',
          'Exact pan-size scaling math (0.5x to 4x)',
        ],
      },
      {
        pageLabel: 'Page 02 · Emulsion Control',
        heading: 'Velvet Oil-in-Water Batters',
        formula: 'Ingredient Temp Match: 20°C–22°C',
        text: 'Cold yogurt meeting warm melted butter shatters emulsions into greasy tunnels. Matching wet temperatures produces fine, cloud-soft honeycomb cells.',
        bullets: [
          'Maillard browning & caramelization curves',
          'Gluten control via fat-coating & gentle folds',
          'Complete 12-issue Crumb Forensics chart',
        ],
      },
    ],
  },
  {
    id: 'sig-frostings',
    title: 'Frostings, Glazes & Ganache Ratios',
    badge: 'Baking Science · Glazes',
    subtitle: 'Temperature Control & Glossy Drip Formulas',
    tabCategory: 'Baking Science',
    coverImage: '/assets/ebooks/premium-celebration-cakes.jpg',
    spineTitle: 'FROSTINGS & GANACHE RATIOS',
    priceLabel: '₹99 · PDF',
    voiceScript:
      'Frostings, Glazes and Ganache Ratios teaches exact chocolate-to-cream ratios, mirror-sheen drip temperatures, and heat-stable cream cheese frostings.',
    pages: [
      {
        pageLabel: 'Page 01 · Ganache & Drip Math',
        heading: 'Glossy Specular Drip Formulas',
        formula: 'Dark 55% Drip: 1:1 Ratio · Pour at 32°C',
        text: 'A mirror-gloss drip depends on cocoa-butter emulsion and pouring temperature. Emulsify warm 80°C cream into finely chopped couverture from the center outward.',
        bullets: [
          'Sharp-Edge Coating Ganache (2.5 : 1 Dark)',
          'Slow-Cascade Glossy Drip (1 : 1 at 32°C)',
          'Silky Whipped Truffle Filling (1 : 1.5)',
        ],
      },
      {
        pageLabel: 'Page 02 · Heat-Stable Frostings',
        heading: 'Zero-Split Cream Cheese Swirls',
        formula: 'Whip Butter First · Fold Cold Cheese Last',
        text: 'Over-beating cream cheese breaks protein bonds into soupy icing. Aerate butter and sugar first, then fold chilled block cream cheese on lowest speed.',
        bullets: [
          'Warm-climate stabilization without shortening',
          'Translucent lemon & vanilla bean pour glazes',
          'Coloring white chocolate ganache cleanly',
        ],
      },
    ],
  },
];

const FEATURED_TABS: FeaturedTab[] = [
  'All Books',
  'Free Ebooks',
  'Eggless Tea Cakes',
  'Baking Science',
];

const AUTO_SLIDE_MS = 5000;

export function EbookSection({
  customEbooks = [],
  onOpenGoldenDetail,
}: EbookSectionProps) {
  // ---- Signature 4-Book 3D Opening & Closing Shelf State ----
  const [featuredTab, setFeaturedTab] = useState<FeaturedTab>('All Books');
  const [openBookId, setOpenBookId] = useState<string | null>(null);
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);
  const [sigBookPages, setSigBookPages] = useState<Record<string, number>>({});
  const booksGridRef = useRef<HTMLDivElement | null>(null);

  // Clicking outside any open 3D book closes its cover smoothly!
  useEffect(() => {
    if (!openBookId) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest('[data-3d-book-card="true"]')) {
        setOpenBookId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openBookId]);

  const visibleSignatureBooks = useMemo(() => {
    if (featuredTab === 'All Books') return SIGNATURE_HARDCOVER_BOOKS;
    return SIGNATURE_HARDCOVER_BOOKS.filter((b) => b.tabCategory === featuredTab);
  }, [featuredTab]);

  // ---- Complete 28+ Book Auto-Turning Reader & Searchable Library State ----
  const defaultIdx = Math.max(
    0,
    CRUMB_EBOOKS.findIndex((b) => b.id === 'dry-cake-collection')
  );
  const [selectedBookId, setSelectedBookId] = useState<string>(
    CRUMB_EBOOKS[defaultIdx].id
  );
  const [pageStage, setPageStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [activeCategory, setActiveCategory] = useState<EbookCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [claimName, setClaimName] = useState('');
  const [claimHandle, setClaimHandle] = useState('');
  const [claimedFree, setClaimedFree] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = CRUMB_EBOOKS.filter((b) => {
      const catMatch =
        activeCategory === 'All' || b.categories.includes(activeCategory);
      if (!catMatch) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.spreads.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.body.toLowerCase().includes(q) ||
            s.bullets?.some((bl) => bl.toLowerCase().includes(q))
        )
      );
    });

    const sorted = [...list];
    if (sortMode === 'newest') {
      sorted.sort((a, b) => a.orderIndex - b.orderIndex);
    } else if (sortMode === 'price-asc') {
      sorted.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortMode === 'price-desc') {
      sorted.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sortMode === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [activeCategory, searchQuery, sortMode]);

  const book: CrumbEbook =
    CRUMB_EBOOKS.find((b) => b.id === selectedBookId) || CRUMB_EBOOKS[0];
  const currentCatalogIndex = CRUMB_EBOOKS.findIndex((b) => b.id === book.id);
  const totalStages = book.spreads.length + 1;
  const isBookOpen = pageStage > 0;
  const activeSpread = isBookOpen ? book.spreads[pageStage - 1] : null;

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: CRUMB_EBOOKS.length };
    for (const cat of EBOOK_CATEGORIES) {
      if (cat === 'All') continue;
      map[cat] = CRUMB_EBOOKS.filter((b) => b.categories.includes(cat)).length;
    }
    return map;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => {
      if (pageStage + 1 < totalStages) {
        setPageStage(pageStage + 1);
      } else {
        const pool = filteredBooks.length > 0 ? filteredBooks : CRUMB_EBOOKS;
        const currInPool = pool.findIndex((b) => b.id === selectedBookId);
        const nextBook = pool[(currInPool + 1 + pool.length) % pool.length];
        setSelectedBookId(nextBook.id);
        setPageStage(0);
      }
    }, AUTO_SLIDE_MS);

    return () => window.clearTimeout(timer);
  }, [autoPlay, pageStage, totalStages, selectedBookId, filteredBooks]);

  const handleSelectBook = (chosen: CrumbEbook, openImmediately = false) => {
    setSelectedBookId(chosen.id);
    setPageStage(openImmediately ? 1 : 0);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleStepPage = (dir: -1 | 1) => {
    setPageStage((prev) => {
      const next = prev + dir;
      if (next < 0) return totalStages - 1;
      if (next >= totalStages) return 0;
      return next;
    });
  };

  const handleStepBook = (dir: -1 | 1) => {
    const pool = filteredBooks.length > 0 ? filteredBooks : CRUMB_EBOOKS;
    const idx = pool.findIndex((b) => b.id === book.id);
    const next = pool[(idx + dir + pool.length) % pool.length];
    setSelectedBookId(next.id);
    setPageStage(0);
  };

  const handleClaimFreeEbook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimName.trim() || !claimHandle.trim()) return;
    setClaimedFree(true);
    setPageStage(1);
    voiceNarrator.speak(
      `Unlocked for ${claimName.trim()}. Turning open the first chapter now.`,
      undefined,
      'Free Basque Ebook'
    );
  };

  const openEbookGoldenPage = (chosen: CrumbEbook) => {
    onOpenGoldenDetail?.({
      id: `golden-ebook-${chosen.id}`,
      kicker: chosen.category,
      title: chosen.title,
      subtitle: chosen.subtitle,
      image: chosen.coverImage,
      priceOrMetric: chosen.isFree
        ? 'FREE PDF'
        : currency === 'INR'
        ? `₹${chosen.priceInr}`
        : chosen.priceUsd,
      specs: [
        { label: 'Length', value: `${chosen.pages} Pages` },
        { label: 'Recipes', value: String(chosen.recipesCount) },
        { label: 'Format', value: 'Digital PDF' },
        { label: 'Delivery', value: 'WhatsApp Direct' },
      ],
      description: chosen.spreads[0]?.body || chosen.subtitle,
      highlights:
        chosen.spreads[1]?.bullets ||
        chosen.spreads[0]?.bullets || [
          'Accurate gram-measured eggless recipes',
          'Baking temperatures, timings & finishing tips',
          'Troubleshooting and storage guidance',
        ],
      scienceNote:
        chosen.spreads[0]?.highlightBox ||
        'Every Crumb Theory eBook explains the exact emulsion, hydration, and baking curve behind each recipe.',
      voiceScript: chosen.voiceSummary,
      enquiryTopic: 'Digital eBook Purchase',
    });
  };

  const whatsappBuyText = book.isFree
    ? `Hi Crumb Theory! I'd love to claim the FREE "${book.title}" PDF.`
    : `Hi Crumb Theory! I would like to buy "${book.title}" (${
        currency === 'INR' ? `₹${book.priceInr}` : book.priceUsd
      }) PDF ebook on WhatsApp.`;
  const whatsappOrderUrl = `${OFFICIAL_LINKS.whatsappDirectUrl}?text=${encodeURIComponent(
    whatsappBuyText
  )}`;

  const priceDisplay = book.isFree
    ? 'FREE'
    : currency === 'INR'
    ? `₹${book.priceInr}`
    : book.priceUsd;

  return (
    <section
      id="ebook"
      className="relative py-20 sm:py-24 lg:py-28 overflow-hidden bg-transparent"
    >
      {/* Ambient Champagne Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/4 -translate-y-1/2 w-[560px] h-[560px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(110,30,42,0.1) 0%, rgba(197,155,67,0.14) 45%, rgba(250,246,240,0) 72%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* ===================================================================== */}
        {/* PART 1: 3D ROTATING, OPENING & CLOSING HARDCOVER VOLUME SHELF         */}
        {/* (All 4 Core Volumes + Hover/Click 135° Cover Swing + Flip Page)       */}
        {/* ===================================================================== */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, rotateX: 14, y: 24 }}
              whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl perspective-1200 rounded-3xl bg-[#FAF6F0]/92 px-6 py-4"
            >
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
                Crumb Theory Ebook &amp; Guide Library · True 3D Hardcover Volumes
              </p>
              <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1D0D0F] leading-[1.1] text-balance">
                Open Any Book in 3D. Flip Real Recipe Pages.
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#3A2226] leading-relaxed">
                Hover or click any 3D hardcover volume below to swing its cover open 135°
                along its spine hinge, flip readable recipe formulas, or open its Golden
                Folio Page for complete details.
              </p>
            </motion.div>

            {/* Category Tabs (All Books · Free Ebooks · Eggless Tea Cakes · Baking Science) */}
            <div
              role="tablist"
              aria-label="Filter signature 3D hardcover volumes"
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/14 self-start lg:self-auto"
            >
              {FEATURED_TABS.map((tab) => {
                const active = featuredTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFeaturedTab(tab);
                      setOpenBookId(null);
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                        : 'text-[#3A2226] hover:text-[#1D0D0F]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 True 3D Hardcover Books Grid (perspective: 1400px, preserve-3d, 135° hinge) */}
          <div
            ref={booksGridRef}
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 lg:gap-7 perspective-1400"
          >
            {visibleSignatureBooks.map((vol, idx) => {
              const isOpen = openBookId === vol.id || hoveredBookId === vol.id;
              const pageIdx = sigBookPages[vol.id] ?? 0;
              const currentPage = vol.pages[pageIdx];
              const claimUrl = `${OFFICIAL_LINKS.whatsappDirectUrl}?text=${encodeURIComponent(
                vol.isFree
                  ? `Hi Crumb Theory! I'd like to claim the FREE "${vol.title}" PDF ebook.`
                  : `Hi Crumb Theory! I'd like to download "${vol.title}" (${vol.priceLabel}) on WhatsApp.`
              )}`;

              return (
                <motion.div
                  key={vol.id}
                  data-3d-book-card="true"
                  initial={{ opacity: 0, rotateY: -28, rotateX: 10, y: 36, scale: 0.94 }}
                  whileInView={{ opacity: 1, rotateY: 0, rotateX: 0, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.78,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setHoveredBookId(vol.id)}
                  onMouseLeave={() => setHoveredBookId((cur) => (cur === vol.id ? null : cur))}
                  className="flex flex-col items-center perspective-1400"
                >
                  {/* 3D Book Stage */}
                  <div className="relative w-full h-[355px] flex items-center justify-center preserve-3d">
                    {/* Soft Floor Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[72%] h-7 rounded-full bg-[#241315]/25 blur-xl"
                    />

                    {/* Rotating 3D Volume Assembly */}
                    <motion.div
                      animate={{
                        rotateY: isOpen ? -4 : -18,
                        rotateX: isOpen ? 2 : 5,
                        x: isOpen ? 18 : 0,
                        scale: isOpen ? 1.03 : 1,
                      }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="relative w-[228px] h-[318px] preserve-3d"
                    >
                      {/* Visible Burgundy 3D Hardcover Spine */}
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 left-0 w-[26px] rounded-l-md bg-gradient-to-b from-[#541520] via-[#6E1E2A] to-[#3A0C14] border-r border-[#C59B43]/40 flex items-center justify-center"
                        style={{
                          transform: 'rotateY(-90deg) translateZ(13px) translateX(-13px)',
                        }}
                      >
                        <span
                          className="font-serif text-[8px] tracking-[0.2em] uppercase text-[#FAF6F0]/90 whitespace-nowrap"
                          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                        >
                          {vol.spineTitle}
                        </span>
                      </div>

                      {/* Visible 3D Layered Cream Page-Block Thickness (Right Edge) */}
                      <div
                        aria-hidden="true"
                        className="absolute top-[5px] bottom-[5px] right-0 w-[22px] rounded-r-sm"
                        style={{
                          transform: 'rotateY(90deg) translateZ(11px) translateX(11px)',
                          background:
                            'repeating-linear-gradient(90deg, #FAF6F0 0px, #FAF6F0 2px, #DFD0B8 2px, #DFD0B8 3px)',
                        }}
                      />

                      {/* READABLE INSIDE RECIPE PAGE (Sits behind closed front cover at Z=0, revealed when cover swings open 135°!) */}
                      <div
                        className="absolute inset-0 rounded-r-xl rounded-l-[3px] bg-[#FAF6F0] border border-[#6E1E2A]/20 shadow-[12px_18px_36px_-14px_rgba(36,19,21,0.34)] p-4 flex flex-col justify-between overflow-hidden"
                        style={{ transform: 'translateZ(0px)' }}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 bottom-0 left-0 w-5 bg-gradient-to-r from-[#241315]/14 to-transparent"
                        />

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${vol.id}-p-${pageIdx}`}
                            initial={{ opacity: 0, rotateY: 36 }}
                            animate={{ opacity: 1, rotateY: 0 }}
                            exit={{ opacity: 0, rotateY: -36 }}
                            transition={{ duration: 0.35 }}
                            style={{ transformOrigin: 'left center' }}
                            className="relative z-10 flex flex-col h-full justify-between"
                          >
                            <div className="space-y-2">
                              <div className="text-[9px] font-mono font-semibold uppercase tracking-[0.14em] text-[#C59B43]">
                                {currentPage.pageLabel}
                              </div>
                              <h4 className="font-serif text-base font-semibold text-[#6E1E2A] leading-tight">
                                {currentPage.heading}
                              </h4>
                              <div className="rounded-lg bg-[#F3ECE1] border border-[#C59B43]/35 px-2.5 py-1.5 font-mono text-[9.5px] font-semibold text-[#241315] tabular-nums">
                                {currentPage.formula}
                              </div>
                              <p className="text-[11px] leading-relaxed text-[#3E272A]">
                                {currentPage.text}
                              </p>
                              <ul className="space-y-1 pt-0.5">
                                {currentPage.bullets.map((b) => (
                                  <li
                                    key={b}
                                    className="flex items-start gap-1.5 text-[10px] text-[#241315] font-medium"
                                  >
                                    <Check className="w-3 h-3 text-[#C59B43] shrink-0 mt-0.5" />
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Inside Book Interactive Actions: Flip Page + Listen + Claim/Download */}
                            <div className="pt-2.5 border-t border-[#6E1E2A]/12 space-y-2">
                              <div className="flex items-center justify-between gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenBookId(vol.id);
                                    setSigBookPages((prev) => ({
                                      ...prev,
                                      [vol.id]: ((prev[vol.id] ?? 0) + 1) % vol.pages.length,
                                    }));
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] transition-colors cursor-pointer"
                                >
                                  <RotateCw className="w-3 h-3" />
                                  <span>Flip Page</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenBookId(vol.id);
                                    voiceNarrator.speak(
                                      `${vol.title}. ${currentPage.heading}. ${currentPage.text}`,
                                      undefined,
                                      vol.title
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#FAF6F0] border border-[#C59B43]/55 text-[#6E1E2A] hover:bg-[#F3ECE1] transition-colors cursor-pointer"
                                >
                                  <Volume2 className="w-3 h-3 text-[#C59B43]" />
                                  <span>Listen</span>
                                </button>
                              </div>

                              <a
                                href={claimUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] transition-colors"
                              >
                                <Download className="w-3 h-3" />
                                <span>
                                  {vol.isFree
                                    ? 'Claim Free Ebook'
                                    : 'Claim / Download Ebook'}
                                </span>
                              </a>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {/* HINGED 3D FRONT HARDCOVER (Strictly at Z=+8px in front before opening; swings open 135° along left spine) */}
                      <motion.div
                        onClick={() => {
                          setOpenBookId((cur) => (cur === vol.id ? null : vol.id));
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setOpenBookId((cur) => (cur === vol.id ? null : vol.id));
                          }
                        }}
                        aria-label={`${vol.title} 3D book. Click to open or close front cover.`}
                        initial={{ rotateY: 0, z: 8 }}
                        animate={{
                          rotateY: isOpen ? -135 : 0,
                          z: 8,
                        }}
                        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          transformOrigin: 'left center',
                          transformStyle: 'preserve-3d',
                          zIndex: 20,
                        }}
                        className="absolute inset-0 rounded-r-xl rounded-l-[3px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                      >
                        {/* Front Cover: Official Full-Color Cover Page Unobstructed at the Very Front */}
                        <div
                          className="absolute inset-0 rounded-r-xl rounded-l-[3px] overflow-hidden bg-[#FAF6F0] border border-[#C59B43]/45 shadow-[14px_20px_36px_-12px_rgba(36,19,21,0.42)]"
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'translateZ(1px)',
                          }}
                        >
                          <img
                            src={vol.coverImage}
                            alt={vol.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {/* Crisp hardcover spine crease sheen */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 bottom-0 left-0 w-3.5 bg-gradient-to-r from-black/28 via-white/22 to-transparent"
                          />
                        </div>

                        {/* Inside Left Cover (Visible at 135° open angle) */}
                        <div
                          className="absolute inset-0 rounded-l-xl rounded-r-[3px] bg-[#F3ECE1] border border-[#6E1E2A]/20 p-4 flex flex-col justify-between shadow-inner"
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(180deg) translateZ(1px)',
                          }}
                        >
                          <div>
                            <p className="text-[8px] font-semibold tracking-[0.2em] uppercase text-[#6E1E2A]">
                              CRUMB THEORY · EDITION
                            </p>
                            <h5 className="mt-1 font-serif text-sm font-semibold text-[#241315] leading-snug">
                              {vol.title}
                            </h5>
                            <p className="mt-1.5 text-[10px] text-[#5B4245] leading-relaxed">
                              {vol.subtitle}
                            </p>
                          </div>
                          <p className="font-serif italic text-[10px] text-[#6E1E2A]">
                            &ldquo;Where Baking Meets Knowledge.&rdquo;
                          </p>
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>

                  {/* Caption & Quick Controls Beneath Each 3D Volume */}
                  <div
                    onClick={() =>
                      onOpenGoldenDetail?.({
                        id: `golden-sig-${vol.id}`,
                        kicker: vol.badge,
                        title: vol.title,
                        subtitle: vol.subtitle,
                        image: vol.coverImage,
                        priceOrMetric: vol.priceLabel,
                        specs: [
                          { label: 'Collection', value: vol.tabCategory },
                          { label: 'Edition', value: vol.priceLabel },
                          { label: 'Format', value: 'Digital PDF' },
                          { label: 'Dietary', value: '100% Eggless' },
                        ],
                        description: vol.pages[0].text,
                        highlights: [
                          ...vol.pages[0].bullets,
                          ...vol.pages[1].bullets.slice(0, 2),
                        ],
                        scienceNote: `${vol.pages[0].formula} — ${vol.pages[1].text}`,
                        voiceScript: vol.voiceScript,
                        enquiryTopic: 'Digital eBook Purchase',
                      })
                    }
                    className="mt-2 text-center space-y-1.5 max-w-[260px] rounded-2xl bg-[#FAF6F0]/92 px-3 py-2.5 cursor-pointer hover:bg-[#FAF6F0] transition-colors"
                  >
                    <h3 className="font-serif text-base font-semibold text-[#1D0D0F] hover:text-[#6E1E2A] transition-colors leading-snug">
                      {vol.title}
                    </h3>
                    <p className="text-xs text-[#3A2226] leading-relaxed">
                      {vol.subtitle}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenBookId((cur) => (cur === vol.id ? null : vol.id));
                        }}
                        className="text-[11px] font-semibold text-[#6E1E2A] hover:underline cursor-pointer"
                      >
                        {isOpen ? 'Close Cover' : 'Open 135° →'}
                      </button>
                      <span className="text-[#C59B43]">·</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenGoldenDetail?.({
                            id: `golden-sig-${vol.id}`,
                            kicker: vol.badge,
                            title: vol.title,
                            subtitle: vol.subtitle,
                            image: vol.coverImage,
                            priceOrMetric: vol.priceLabel,
                            specs: [
                              { label: 'Collection', value: vol.tabCategory },
                              { label: 'Edition', value: vol.priceLabel },
                              { label: 'Format', value: 'Digital PDF' },
                              { label: 'Dietary', value: '100% Eggless' },
                            ],
                            description: vol.pages[0].text,
                            highlights: [
                              ...vol.pages[0].bullets,
                              ...vol.pages[1].bullets.slice(0, 2),
                            ],
                            scienceNote: `${vol.pages[0].formula} — ${vol.pages[1].text}`,
                            voiceScript: vol.voiceScript,
                            enquiryTopic: 'Digital eBook Purchase',
                          });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] text-[10px] font-semibold cursor-pointer hover:brightness-105"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Golden Page</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* PART 2: AUTO-TURNING 5-SECOND FEATURED EBOOK READER + FULL 28+ SHELF  */}
        {/* ===================================================================== */}
        <div className="space-y-8 pt-6 border-t border-[#6E1E2A]/12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
                Auto-Turning Reader · Complete {CRUMB_EBOOKS.length}-Book Digital Archive
              </p>
              <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#241315]">
                Interactive Book Reader &amp; Full Catalog
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
                  autoPlay
                    ? 'bg-[#6E1E2A] text-[#FAF6F0] border-[#6E1E2A]'
                    : 'bg-[#F3ECE1] text-[#6E1E2A] border-[#6E1E2A]/25'
                }`}
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoPlay ? 'Auto-Slide 5s: On' : 'Auto-Slide: Paused'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  voiceNarrator.speak(book.voiceSummary, undefined, book.title)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#FAF6F0] text-[#6E1E2A] border border-[#C59B43]/60 hover:bg-[#F3ECE1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C59B43]" />
                <span>Speak Book Brief</span>
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className="rounded-[2.25rem] glass-panel p-6 sm:p-10 lg:p-12 overflow-hidden scroll-mt-24"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* LEFT: 3D AUTO-OPENING BOOK READER */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center perspective-1400 py-4">
                <div className="relative w-full max-w-[440px] h-[395px] sm:h-[435px] flex items-center justify-center preserve-3d">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 w-[78%] h-10 rounded-full bg-[#241315]/28 blur-2xl"
                  />

                  <motion.div
                    animate={{
                      x: isBookOpen ? 46 : 0,
                      rotateY: isBookOpen ? -6 : -18,
                      rotateX: isBookOpen ? 3 : 6,
                    }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-[248px] sm:w-[280px] h-[345px] sm:h-[388px] preserve-3d"
                  >
                    {/* Burgundy Hardcover Spine */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 left-0 w-[28px] rounded-l-md bg-gradient-to-b from-[#541520] via-[#6E1E2A] to-[#3B0D15] border-r border-[#C59B43]/35 flex items-center justify-center"
                      style={{
                        transform: 'rotateY(-90deg) translateZ(14px) translateX(-14px)',
                      }}
                    >
                      <span
                        className="font-serif text-[9px] tracking-[0.22em] uppercase text-[#FAF6F0]/90 whitespace-nowrap overflow-hidden text-ellipsis max-h-[300px]"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                      >
                        CRUMB THEORY · {book.title.toUpperCase()}
                      </span>
                    </div>

                    {/* Thick Layered Cream Paper Block */}
                    <div
                      aria-hidden="true"
                      className="absolute top-[5px] bottom-[5px] right-0 w-[22px] rounded-r-sm"
                      style={{
                        transform: 'rotateY(90deg) translateZ(11px) translateX(11px)',
                        background:
                          'repeating-linear-gradient(90deg, #FAF6F0 0px, #FAF6F0 2px, #DFD1BC 2px, #DFD1BC 3px)',
                      }}
                    />

                    {/* INSIDE RIGHT PAGE (Sits behind closed front cover at Z=0) */}
                    <div
                      className="absolute inset-0 rounded-r-2xl rounded-l-[4px] bg-[#FAF6F0] border border-[#6E1E2A]/18 shadow-[14px_20px_42px_-16px_rgba(36,19,21,0.32)] overflow-hidden flex flex-col justify-between p-5 sm:p-6"
                      style={{ transform: 'translateZ(0px)' }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 bottom-0 left-0 w-7 bg-gradient-to-r from-[#241315]/14 via-[#241315]/4 to-transparent"
                      />

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${book.id}-spread-${pageStage}`}
                          initial={{ opacity: 0, rotateY: 42, x: 14 }}
                          animate={{ opacity: 1, rotateY: 0, x: 0 }}
                          exit={{ opacity: 0, rotateY: -45, x: -16 }}
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                          style={{ transformOrigin: 'left center' }}
                          className="relative z-10 flex flex-col h-full justify-between"
                        >
                          {activeSpread ? (
                            <>
                              <div className="space-y-2.5">
                                <div className="text-[10px] font-mono font-semibold tracking-[0.14em] uppercase text-[#C59B43]">
                                  {activeSpread.pageTag}
                                </div>
                                <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#6E1E2A] leading-snug">
                                  {activeSpread.heading}
                                </h4>
                                <p className="text-xs leading-relaxed text-[#3E272A]">
                                  {activeSpread.body}
                                </p>

                                {activeSpread.bullets && (
                                  <ul className="pt-1.5 space-y-1.5">
                                    {activeSpread.bullets.map((b) => (
                                      <li
                                        key={b}
                                        className="flex items-start gap-2 text-[11px] sm:text-xs text-[#241315] font-medium"
                                      >
                                        <Check className="w-3.5 h-3.5 text-[#C59B43] shrink-0 mt-0.5" />
                                        <span>{b}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}

                                {activeSpread.highlightBox && (
                                  <div className="mt-2 rounded-xl bg-[#F3ECE1] border border-[#C59B43]/35 px-3 py-2 font-mono text-[10px] text-[#6E1E2A] leading-relaxed">
                                    {activeSpread.highlightBox}
                                  </div>
                                )}
                              </div>

                              <div className="pt-3 border-t border-[#6E1E2A]/12 flex items-center justify-between text-[10px] font-mono text-[#5B4245]">
                                <span>CRUMB THEORY</span>
                                <span>
                                  Page {pageStage} / {book.spreads.length}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col justify-center items-center h-full text-center px-3">
                              <BookOpen className="w-7 h-7 text-[#6E1E2A]/40 mb-2" />
                              <p className="font-serif text-sm text-[#6E1E2A]">
                                Opening {book.title}...
                              </p>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* HINGED 3D FRONT COVER (Strictly at Z=+8px in front before opening!) */}
                    <motion.div
                      onClick={() => handleStepPage(1)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleStepPage(1);
                        }
                      }}
                      aria-label={`${book.title} cover. Click to open or turn page.`}
                      initial={{ rotateY: 0, z: 8 }}
                      animate={{ rotateY: isBookOpen ? -145 : 0, z: 8 }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        zIndex: 20,
                      }}
                      className="absolute inset-0 rounded-r-2xl rounded-l-[4px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                    >
                      <div
                        className="absolute inset-0 rounded-r-2xl rounded-l-[4px] overflow-hidden bg-[#FAF6F0] border border-[#6E1E2A]/25 shadow-[18px_24px_45px_-14px_rgba(36,19,21,0.42)]"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'translateZ(1px)',
                        }}
                      >
                        <img
                          src={book.coverImage}
                          alt={`${book.title} official cover`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r from-black/25 via-white/25 to-transparent"
                        />
                      </div>

                      <div
                        className="absolute inset-0 rounded-l-2xl rounded-r-[4px] bg-[#F3ECE1] border border-[#6E1E2A]/20 p-5 flex flex-col justify-between shadow-inner"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg) translateZ(1px)',
                        }}
                      >
                        <div>
                          <p className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#6E1E2A]">
                            CRUMB THEORY · EDITION #{book.orderIndex}
                          </p>
                          <h5 className="mt-1.5 font-serif text-base font-semibold text-[#241315] leading-snug">
                            {book.title}
                          </h5>
                          <p className="mt-2 text-[11px] text-[#5B4245] leading-relaxed line-clamp-3">
                            {book.subtitle}
                          </p>
                        </div>

                        <div className="rounded-xl overflow-hidden h-36 border border-[#C59B43]/30 opacity-90">
                          <img
                            src={book.coverImage}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <p className="font-serif italic text-[11px] text-[#6E1E2A]">
                          &ldquo;Where Baking Meets Knowledge.&rdquo;
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>

                {/* Progress Bar + Page Turn Controls */}
                <div className="mt-4 w-full max-w-[380px] space-y-3">
                  <div className="h-1 w-full rounded-full bg-[#6E1E2A]/12 overflow-hidden">
                    {autoPlay && (
                      <motion.div
                        key={`${book.id}-${pageStage}-${autoPlay}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: AUTO_SLIDE_MS / 1000, ease: 'linear' }}
                        className="h-full bg-gradient-to-r from-[#6E1E2A] via-[#C59B43] to-[#6E1E2A] origin-left"
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleStepPage(-1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#241315] hover:bg-[#EAE0D1] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev Page</span>
                    </button>

                    <span className="font-mono text-[11px] text-[#5B4245] tabular-nums">
                      {pageStage === 0
                        ? `Cover · #${currentCatalogIndex + 1}/${CRUMB_EBOOKS.length}`
                        : `Page ${pageStage}/${book.spreads.length}`}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleStepPage(1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] transition-colors cursor-pointer"
                    >
                      <span>{pageStage === 0 ? 'Open Cover' : 'Turn Page'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3 text-[11px] font-medium text-[#6E1E2A]">
                    <button
                      type="button"
                      onClick={() => handleStepBook(-1)}
                      className="hover:underline cursor-pointer"
                    >
                      ← Previous Book
                    </button>
                    <span className="text-[#C59B43]">·</span>
                    <button
                      type="button"
                      onClick={() => handleStepBook(1)}
                      className="hover:underline cursor-pointer"
                    >
                      Next Book →
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT: AUTHENTIC CRUMB THEORY EBOOK DOSSIER */}
              <motion.div
                key={book.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-5"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#6E1E2A]">
                    {book.category}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#241315] leading-[1.12]">
                    {book.title}
                  </h3>
                  <p className="mt-2 font-serif italic text-sm sm:text-base text-[#5B4245]">
                    {book.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 rounded-2xl border border-[#6E1E2A]/16 bg-[#FAF6F0]/85 divide-y sm:divide-y-0 sm:divide-x divide-[#6E1E2A]/12 overflow-hidden text-center">
                  <div className="p-3">
                    <div className="font-serif text-lg font-semibold text-[#241315] tabular-nums">
                      {book.pages}
                    </div>
                    <div className="text-[10px] tracking-[0.14em] uppercase text-[#5B4245]">
                      Pages
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-serif text-lg font-semibold text-[#241315] tabular-nums">
                      {book.recipesCount}
                    </div>
                    <div className="text-[10px] tracking-[0.14em] uppercase text-[#5B4245]">
                      Recipes
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-serif text-base font-semibold text-[#241315]">
                      PDF
                    </div>
                    <div className="text-[10px] tracking-[0.14em] uppercase text-[#5B4245]">
                      WhatsApp
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-serif text-base font-semibold text-[#241315]">
                      English
                    </div>
                    <div className="text-[10px] tracking-[0.14em] uppercase text-[#5B4245]">
                      Language
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#C59B43]/45 bg-[#FAF6F0]/90 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-serif text-3xl font-semibold text-[#6E1E2A] tabular-nums">
                      {priceDisplay}
                    </div>

                    {!book.isFree && (
                      <div
                        role="group"
                        aria-label="Currency selector"
                        className="inline-flex items-center p-0.5 rounded-full border border-[#6E1E2A]/25 bg-[#F3ECE1]"
                      >
                        {(['INR', 'USD'] as const).map((cur) => (
                          <button
                            key={cur}
                            type="button"
                            onClick={() => setCurrency(cur)}
                            className={`px-3 py-1 text-[11px] font-semibold rounded-full transition-colors cursor-pointer ${
                              currency === cur
                                ? 'bg-[#6E1E2A] text-[#FAF6F0]'
                                : 'text-[#5B4245] hover:text-[#241315]'
                            }`}
                          >
                            {cur}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {book.isFree && !claimedFree ? (
                    <form onSubmit={handleClaimFreeEbook} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={claimName}
                          onChange={(e) => setClaimName(e.target.value)}
                          placeholder="Your Name"
                          required
                          className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-[#F3ECE1]/70 border border-[#6E1E2A]/20 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                        <input
                          type="text"
                          value={claimHandle}
                          onChange={(e) => setClaimHandle(e.target.value)}
                          placeholder="@instagram or WhatsApp"
                          required
                          className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-[#F3ECE1]/70 border border-[#6E1E2A]/20 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-md transition-all cursor-pointer"
                      >
                        <LockOpen className="w-4 h-4" />
                        <span>Unlock &amp; Open Free Ebook Now</span>
                      </button>
                    </form>
                  ) : (
                    <a
                      href={whatsappOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-[0_14px_30px_-14px_rgba(110,30,42,0.65)] transition-all hover:-translate-y-0.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        {book.isFree
                          ? 'Get Full Free PDF on WhatsApp →'
                          : `Buy on WhatsApp (${OFFICIAL_LINKS.whatsappDirectNumber}) →`}
                      </span>
                    </a>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5B4245]">
                    <span>Digital PDF shared directly with you on WhatsApp.</span>
                    <a
                      href={OFFICIAL_LINKS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#6E1E2A] hover:underline"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>DM @crumb_theory.in</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-lg font-semibold text-[#241315]">
                      About this eBook
                    </h4>
                    <button
                      type="button"
                      onClick={() => openEbookGoldenPage(book)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] text-xs font-semibold shadow-sm hover:brightness-105 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Golden Detail Page</span>
                    </button>
                  </div>
                  <p className="text-sm text-[#3E272A] leading-relaxed">
                    {book.spreads[0]?.body}
                  </p>
                  {(book.spreads[1]?.bullets || book.spreads[0]?.bullets) && (
                    <div className="pt-2">
                      <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6E1E2A] mb-2">
                        {book.spreads[1]?.bullets
                          ? book.spreads[1].heading
                          : book.spreads[0].heading}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#241315]">
                        {(book.spreads[1]?.bullets || book.spreads[0]?.bullets || []).map(
                          (ch) => (
                            <div key={ch} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#C59B43] shrink-0 mt-0.5" />
                              <span>{ch}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* OWNER-ADDED LIVE EDITIONS (Published via Owner Portal) */}
        {customEbooks.length > 0 && (
          <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-[#FDF5E2] to-[#F6E6C2] border border-[#C59B43]/60 p-6 sm:p-8 space-y-5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#8A611C]">
                  Fresh From The Crumb Theory Studio
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1D0D0F]">
                  New Owner-Published Editions
                </h3>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customEbooks.map((ce) => (
                <div
                  key={ce.id}
                  className="rounded-2xl bg-[#FFFDF8] border border-[#C59B43]/45 p-5 flex flex-col justify-between space-y-3 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#6E1E2A] text-[#FAF6F0]">
                        {ce.badge}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#6E1E2A]">
                        {ce.priceInr === 0
                          ? 'FREE'
                          : currency === 'INR'
                          ? `₹${ce.priceInr}`
                          : ce.priceUsd}
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-[#1D0D0F]">
                      {ce.title}
                    </h4>
                    <p className="text-xs font-medium text-[#6E1E2A]">{ce.category}</p>
                    <p className="text-xs text-[#3A2226] leading-relaxed line-clamp-3">
                      {ce.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenGoldenDetail?.({
                        id: `golden-custom-${ce.id}`,
                        kicker: `${ce.badge} · ${ce.category}`,
                        title: ce.title,
                        subtitle: ce.subtitle,
                        priceOrMetric:
                          ce.priceInr === 0
                            ? 'FREE'
                            : currency === 'INR'
                            ? `₹${ce.priceInr}`
                            : ce.priceUsd,
                        specs: [
                          { label: 'Category', value: ce.category },
                          { label: 'Edition', value: ce.badge },
                          { label: 'Format', value: 'Digital PDF' },
                          { label: 'Delivery', value: 'WhatsApp / Direct' },
                        ],
                        description: ce.description,
                        highlights: ce.highlights,
                        enquiryTopic: 'Digital eBook Purchase',
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] text-xs font-semibold hover:brightness-105 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Golden Page</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* PART 3: COMPLETE 29-BOOK SEARCHABLE, FILTERABLE, SORTABLE LIBRARY     */}
        {/* ===================================================================== */}
        <div id="recipe-library" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl bg-[#FAF6F0]/92 px-6 py-4">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D0D0F]">
                Complete Recipe Library
              </h3>
              <p className="text-xs sm:text-sm text-[#3A2226] mt-1">
                Showing{' '}
                <span className="font-mono font-semibold text-[#6E1E2A] tabular-nums">
                  {filteredBooks.length}
                </span>{' '}
                of {CRUMB_EBOOKS.length} official Crumb Theory baking eBooks. Click any
                book to load it into the 3D reader or open its Golden Page.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#5B4245] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search eBooks…"
                  aria-label="Search eBooks"
                  className="w-full pl-10 pr-9 py-2.5 text-sm rounded-full bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#241315] placeholder:text-[#5B4245]/70 focus:outline-none focus:border-[#6E1E2A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B4245] hover:text-[#6E1E2A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative inline-flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#6E1E2A] absolute left-3.5 pointer-events-none" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label="Sort eBooks"
                  className="pl-9 pr-8 py-2.5 text-xs sm:text-sm font-medium rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/20 text-[#241315] focus:outline-none focus:border-[#6E1E2A] cursor-pointer"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Sort: Price Low → High</option>
                  <option value="price-desc">Sort: Price High → Low</option>
                  <option value="title-asc">Sort: Title A → Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* All 8 Exact Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {EBOOK_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#6E1E2A] text-[#FAF6F0] border-[#6E1E2A] shadow-sm'
                      : 'bg-[#FAF6F0] text-[#241315] border-[#6E1E2A]/16 hover:border-[#6E1E2A]/45 hover:bg-[#F3ECE1]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-[#E4C276]' : 'text-[#5B4245]'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredBooks.length === 0 ? (
            <div className="rounded-3xl glass-panel p-10 text-center space-y-3">
              <p className="font-serif text-xl text-[#241315]">
                No eBooks matched &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="px-5 py-2 text-xs font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] cursor-pointer"
              >
                Reset Library Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5 perspective-1200">
              {filteredBooks.map((item, idx) => {
                const isSelected = item.id === book.id;
                return (
                  <motion.div
                    key={item.id}
                    onClick={() => openEbookGoldenPage(item)}
                    initial={{ opacity: 0, rotateX: 16, y: 22, scale: 0.95 }}
                    whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.5,
                      delay: Math.min(idx % 5, 4) * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`group flex flex-col justify-between text-left rounded-2xl p-2.5 sm:p-3 transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-[0_20px_38px_-14px_rgba(110,30,42,0.55)] -translate-y-1'
                        : 'glass-panel text-[#241315] hover:-translate-y-1.5 hover:shadow-lg'
                    }`}
                  >
                    <div className="w-full text-left">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectBook(item, false);
                        }}
                        aria-label={`Preview ${item.title} in interactive 3D reader`}
                        className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#EAE0D2] shadow-sm block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                      >
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {item.isFree && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#6E1E2A] text-[#FAF6F0] text-[9px] font-bold tracking-wider uppercase shadow">
                            Free
                          </span>
                        )}
                      </button>

                      <div className="mt-3 px-0.5 space-y-1">
                        <div
                          className={`font-serif text-sm sm:text-[15px] font-semibold leading-snug line-clamp-2 ${
                            isSelected ? 'text-[#FAF6F0]' : 'text-[#241315] group-hover:text-[#6E1E2A] transition-colors'
                          }`}
                        >
                          {item.title}
                        </div>
                        <div
                          className={`text-[10px] leading-snug line-clamp-2 ${
                            isSelected ? 'text-[#F3ECE1]/80' : 'text-[#5B4245]'
                          }`}
                        >
                          {item.category}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-current/10 px-0.5 flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs sm:text-sm font-semibold tabular-nums ${
                          isSelected ? 'text-[#E4C276]' : 'text-[#6E1E2A]'
                        }`}
                      >
                        {item.isFree
                          ? 'FREE'
                          : currency === 'INR'
                          ? `₹${item.priceInr}`
                          : item.priceUsd}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEbookGoldenPage(item);
                        }}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B43] ${
                          isSelected
                            ? 'bg-[#E4C276] text-[#241315]'
                            : 'bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#E7C670] hover:text-[#241315]'
                        }`}
                      >
                        Golden Page →
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
