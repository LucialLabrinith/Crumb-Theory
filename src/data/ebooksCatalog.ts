import { EBOOK_COVER_IMAGE } from './crumbTheoryData';

export type EbookCategory =
  | 'All'
  | 'Cake Fundamentals'
  | 'Cookie Lab'
  | 'Chocolate'
  | 'Pastry'
  | 'Baking Science'
  | 'Ingredient Guide'
  | 'Techniques';

export const EBOOK_CATEGORIES: EbookCategory[] = [
  'All',
  'Cake Fundamentals',
  'Cookie Lab',
  'Chocolate',
  'Pastry',
  'Baking Science',
  'Ingredient Guide',
  'Techniques',
];

export interface EbookSpread {
  pageTag: string;
  heading: string;
  body: string;
  bullets?: string[];
  highlightBox?: string;
}

export interface CrumbEbook {
  id: string;
  orderIndex: number;
  title: string;
  subtitle: string;
  categories: Exclude<EbookCategory, 'All'>[];
  category: string;
  coverImage: string;
  priceInr: number;
  priceUsd: string;
  isFree?: boolean;
  pages: number;
  recipesCount: number;
  format: string;
  language: string;
  voiceSummary: string;
  spreads: EbookSpread[];
}

export const CRUMB_EBOOKS: CrumbEbook[] = [
  {
    id: 'complete-baking-home-bakery-business-guide',
    orderIndex: 1,
    title: 'The complete baking and home bakery business guide',
    subtitle: 'From understanding ingredients & recipes to costing, pricing, branding & launching your own home bakery.',
    categories: [
      'Cake Fundamentals',
      'Cookie Lab',
      'Chocolate',
      'Pastry',
      'Baking Science',
      'Ingredient Guide',
      'Techniques',
    ],
    category:
      'Cake Fundamentals · Cookie Lab · Chocolate · Pastry · Baking Science · Ingredient Guide · Techniques',
    coverImage: '/assets/ebooks/complete-baking-business-guide.jpg',
    priceInr: 199,
    priceUsd: '$2.49',
    pages: 64,
    recipesCount: 25,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The complete baking and home bakery business guide covers all seven pillars—baking fundamentals, frosting, ingredient substitutions, troubleshooting, costing, pricing, and branding—in one 64-page digital manual for 199 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · All-in-One Manual',
        heading: 'Every Home Baker Should Have This Guide',
        body: 'From understanding baking chemistry and mastering foundational recipes to calculating exact recipe costs, packaging margins, and marketing your home bakery—everything lives inside one structured resource.',
        highlightBox: 'All 7 Categories Covered · 64 Illustrated Pages · Digital PDF via WhatsApp',
      },
      {
        pageTag: 'Page 02 · Inside the Curriculum',
        heading: '9 Core Pillars Included',
        body: 'Built to take you smoothly from home-oven confidence to profitable bakery orders.',
        bullets: [
          'Baking fundamentals, frosting & clean decoration',
          'Ingredient substitutions & exact gram measurement charts',
          'Complete troubleshooting tables for cakes, cookies & ganache',
          'Costing, pricing worksheets, menu planning & branding',
        ],
      },
      {
        pageTag: 'Page 03 · Business Readiness',
        heading: 'Pricing & Home-Bakery Launch',
        body: 'Stop guessing cake prices. Use our step-by-step overhead formula to calculate ingredient cost, packaging, electricity, and healthy profit margins.',
        highlightBox: 'Includes ready-to-use Order Sheet & Pricing Calculator Reference',
      },
    ],
  },
  {
    id: 'little-baker-recipe',
    orderIndex: 2,
    title: 'Little Baker recipe',
    subtitle: 'Little Hands. Big Baking Dreams. 8 Fun Bakery-Style Recipes for Young & Family Bakers.',
    categories: ['Cake Fundamentals', 'Cookie Lab', 'Chocolate', 'Pastry'],
    category: 'Cake Fundamentals · Cookie Lab · Chocolate · Pastry',
    coverImage: '/assets/ebooks/little-baker-recipe.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 18,
    recipesCount: 8,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Little Baker recipe brings eight fun, kid-friendly bakery creations including mini cinnamon rolls, chocolate doughnuts, jam thumbprint cookies, and mini apple crumble cups for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Family Baking',
        heading: '8 Delightful Homemade Recipes',
        body: 'Designed with clear visual steps and safe kitchen techniques so kids and parents can bake joyful weekend treats together without overwhelm.',
        bullets: [
          'Mini Cinnamon Rolls & Baked Chocolate Doughnuts',
          'Jam Thumbprint Cookies & Chocolate Hazelnut Bread Rolls',
          'Mini Apple Crumble Cups & Vanilla Custard Tarts',
          'Mini Lemon Loaf Cakes & Homemade Cheese Crackers',
        ],
      },
      {
        pageTag: 'Page 02 · Kitchen Confidence',
        heading: 'Step-by-Step Illustrated Guidance',
        body: 'Every recipe lists simple tools, accurate measurements, and safety checkpoints tailored for young home bakers.',
        highlightBox: 'Format: Digital PDF via WhatsApp · 8 Illustrated Recipes',
      },
    ],
  },
  {
    id: 'tea-cake',
    orderIndex: 3,
    title: 'Tea cake',
    subtitle: 'The Art of Tea-Time Cakes · 5 Distinctive International & Classic Creations.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/tea-time-cakes.jpg',
    priceInr: 49,
    priceUsd: '$0.79',
    pages: 14,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Tea cake features five distinctive international tea-time cakes—Japanese Castella, Swedish Tosca Cake, Italian Torta Caprese, German Butterkuchen, and Portuguese Orange Olive Oil Cake—for 49 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 5 Tea-Time Classics',
        heading: 'Crafted for Slow, Beautiful Tea Moments',
        body: 'Explore five beloved bakery tea cakes adapted with eggless formulation science and exact gram precision.',
        bullets: [
          '01. Japanese Castella Cake (Honey Sponge)',
          '02. Swedish Toscakaka (Caramelized Almond Top)',
          '03. Italian Torta Caprese (Almond Chocolate)',
          '04. German Butterkuchen & Portuguese Orange Olive Oil Cake',
        ],
      },
      {
        pageTag: 'Page 02 · Crumb Technique',
        heading: 'Moistness & Glaze Finish',
        body: 'Includes temperature-timing tables, pan sizing guidance, and 4-day storage tips for bakery counters and gifting.',
        highlightBox: '100% Eggless Formulations · 5 Complete Recipes · ₹49',
      },
    ],
  },
  {
    id: 'the-art-of-rusk-making',
    orderIndex: 4,
    title: 'The art of rusk making',
    subtitle: '6 Premium Bakery-Style Double-Baked Crispy Rusk Recipes.',
    categories: ['Cookie Lab'],
    category: 'Cookie Lab',
    coverImage: '/assets/ebooks/art-of-rusk-making.jpg',
    priceInr: 49,
    priceUsd: '$0.79',
    pages: 14,
    recipesCount: 6,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The art of rusk making teaches six bakery-style double-baked crispy rusks including Classic Milk Rusk, Jeera Rusk, Elaichi Rusk, Fruit and Nut, Whole Wheat, and Suji Rusk for 49 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 6 Crispy Varieties',
        heading: 'Traditional Indian Bakery Rusks at Home',
        body: 'Master the authentic double-baking drying method that produces shatteringly crisp, chai-ready rusks with zero sogginess.',
        bullets: [
          'Classic Milk Rusk & Aromatic Jeera Rusk',
          'Cardamom Elaichi Rusk & Tutti-Frutti Nut Rusk',
          'Wholesome Whole Wheat & Golden Suji Rusk',
        ],
      },
      {
        pageTag: 'Page 02 · Double-Bake Science',
        heading: 'Moisture Dehydration Curve',
        body: 'Learn exact first-bake loaf cooling rest and low-temp second-bake dehydrating times for 30-day airtight crunch.',
        highlightBox: 'First Bake: 180°C · Second Crisp Bake: 130°C · 6 Recipes',
      },
    ],
  },
  {
    id: 'the-tiramisu-collection',
    orderIndex: 5,
    title: 'The tiramisu collection',
    subtitle: '5 Premium Italian-Inspired Eggless Mascarpone Tiramisu Creations.',
    categories: ['Cake Fundamentals', 'Pastry'],
    category: 'Cake Fundamentals · Pastry',
    coverImage: '/assets/ebooks/tiramisu-collection.jpg',
    priceInr: 49,
    priceUsd: '$0.79',
    pages: 14,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The tiramisu collection includes five Italian-inspired eggless mascarpone tiramisu creations with espresso soak balance and zero-weeping cream stability for 49 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 5 Signature Flavours',
        heading: 'Silky Mascarpone & Perfect Soak',
        body: 'Whip silky, non-splitting mascarpone mousse and calibrate espresso soak timing so sponge layers stay cloud-soft without getting soggy.',
        bullets: [
          'Classic Espresso Mascarpone Tiramisu',
          'Biscoff Caramel & Hazelnut Praline Tiramisu',
          'Matcha White Chocolate & Berry Compote Tiramisu',
        ],
      },
      {
        pageTag: 'Page 02 · Emulsion Tip',
        heading: 'Zero-Grain Mascarpone Folding',
        body: 'Fold chilled soft-peak cream gently into tempered mascarpone to lock in an airy patisserie lift.',
        highlightBox: 'Soak Dip Time: 1.5 seconds per Savoiardi finger · ₹49',
      },
    ],
  },
  {
    id: 'the-world-of-donuts-and-bomboloni',
    orderIndex: 6,
    title: 'The world of donuts and bomboloni',
    subtitle: '10 Signature Recipes · Pillowy Enriched Doughs, Gourmet Custards & Glazes.',
    categories: ['Cookie Lab', 'Pastry'],
    category: 'Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/donuts-bomboloni.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 24,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The world of donuts and bomboloni teaches ten pillowy yeast dough recipes with vanilla custard, Nutella, pistachio, and Lotus Biscoff fillings plus oil-temperature control for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Signature Creations',
        heading: 'Cloud-Soft Brioche Bomboloni & Glazed Rings',
        body: 'Achieve the signature golden fry-line ring and feather-light crumb filled with silky pastry cream, dark ganache, and berry compotes.',
        bullets: [
          'Yeast dough preparation & windowpane proofing checks',
          'Deep-frying 175°C oil calibration (plus baked option)',
          'Gourmet custard, pistachio & hazelnut chocolate fillings',
        ],
      },
      {
        pageTag: 'Page 02 · Troubleshooting',
        heading: 'Preventing Greasy or Dense Dough',
        body: 'Complete proofing timeline and sugar-dusting humidity controls so donuts stay soft for hours.',
        highlightBox: 'Fry Temp: 172°C–175°C · 10 Recipes · 24 Pages',
      },
    ],
  },
  {
    id: 'the-world-of-cookies',
    orderIndex: 7,
    title: 'The world of cookies',
    subtitle: 'An International Collection of 10 Premium Bakery-Style Cookie Recipes.',
    categories: ['Cookie Lab'],
    category: 'Cookie Lab',
    coverImage: '/assets/ebooks/world-of-cookies.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 22,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The world of cookies is an international collection of ten premium cookies covering chunky NYC gooey centers, brown-butter crisp edges, and spread-control cookie science for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Global Cookies',
        heading: '10 Premium Cookies · 10 Unique Textures',
        body: 'Master chewy, fudgy, crisp, and stuffed bakery cookies with exact dough chilling times and sugar-ratio charts.',
        bullets: [
          'NYC Chunky Dark Chocolate & Walnut Cookies',
          'Brown Butter Sea-Salt & Double Espresso Cookies',
          'Pistachio Stuffed, Red Velvet & Oatmeal Cranberry',
        ],
      },
      {
        pageTag: 'Page 02 · Cookie Lab Science',
        heading: 'Controlling Spread & Gooey Centers',
        body: 'Learn how butter temperature, brown-to-white sugar ratios, and 12-hour cold dough hydration transform flavor.',
        highlightBox: 'Dough Chill: Minimum 2 hrs at 4°C · Bake at 180°C',
      },
    ],
  },
  {
    id: 'international-baked-collection',
    orderIndex: 8,
    title: 'International baked collection',
    subtitle: '10 Iconic Baked Creations from Around the World · One Beautiful Collection.',
    categories: ['Cake Fundamentals', 'Cookie Lab', 'Chocolate', 'Pastry'],
    category: 'Cake Fundamentals · Cookie Lab · Chocolate · Pastry',
    coverImage: '/assets/ebooks/international-baked-collection.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 26,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'International baked collection takes you around the globe with ten iconic regional bakes including Swedish Princess Cake, Babka, Stollen, Basque Tart, and Swiss Roll for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · A World of Baking',
        heading: '10 Celebrated Global Classics',
        body: 'Bring European, Japanese, and classic café specialties into your home kitchen with clear, reliable eggless methods.',
        bullets: [
          'Chocolate Swirl Babka & Traditional German Stollen',
          'Swedish Marzipan Cake & Viennese Apple Strudel',
          'Honey Castella, Basque Flan & Spiced Roll Cakes',
        ],
      },
      {
        pageTag: 'Page 02 · Precision Techniques',
        heading: 'Adapted for Home Ovens',
        body: 'Every international bake is calibrated in grams with locally accessible ingredients and clear shaping photos.',
        highlightBox: '10 International Recipes · 26 Pages · ₹99',
      },
    ],
  },
  {
    id: 'the-art-of-bread',
    orderIndex: 9,
    title: 'The art of bread',
    subtitle: 'The Art of Bread Making · 5 Bakery-Style Everyday Bread Recipes.',
    categories: ['Pastry', 'Techniques'],
    category: 'Pastry · Techniques',
    coverImage: '/assets/ebooks/art-of-bread.jpg',
    priceInr: 69,
    priceUsd: '$0.99',
    pages: 16,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The art of bread teaches five beginner-friendly bakery bread recipes: Classic White Milk Bread, Herb Focaccia, Braided Brioche, Garlic Dinner Rolls, and Crusty Bagels for 69 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 5 Bakery Breads',
        heading: 'From Your Kitchen to Your Favourite Bakery',
        body: 'Understand yeast activation, gluten kneading, bulk fermentation, and oven steam for pillowy homemade bread.',
        bullets: [
          'Soft Classic Milk Sandwich Loaf',
          'Rosemary & Olive Oil Focaccia',
          'Golden Braided Brioche & Garlic Pull-Apart Rolls',
          'Chewy Bakery-Style Sesame Bagels',
        ],
      },
      {
        pageTag: 'Page 02 · Fermentation Basics',
        heading: 'Poke-Test & Gluten Windowpane',
        body: 'Eliminate dense, under-proofed loaves using visual dough-readiness benchmarks instead of guesswork.',
        highlightBox: '5 Signature Breads · Beginner-Friendly Techniques · ₹69',
      },
    ],
  },
  {
    id: 'the-macaroon-recipe',
    orderIndex: 10,
    title: 'The macaroon recipe',
    subtitle: 'The Macaron Atelier · The Art of French Macarons, Feet, Shells & Fillings.',
    categories: ['Cookie Lab', 'Pastry'],
    category: 'Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/macaron-atelier.jpg',
    priceInr: 69,
    priceUsd: '$0.99',
    pages: 18,
    recipesCount: 6,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'The macaroon recipe—our Macaron Atelier guide—breaks down macaronage ribbon consistency, skin drying, ruffled feet, and six patisserie ganache fillings for 69 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Macaron Mastery',
        heading: 'A Little French Patisserie in Every Bite',
        body: 'Demystify humidity control, figure-8 macaronage folding, oven tray positioning, and 24-hour maturation so shells turn smooth and chewy.',
        bullets: [
          '6 Signature Macaron Flavours & Fillings',
          'Salted Caramel, Pistachio & Rose Raspberry Ganaches',
          'Complete Hollow-Shell & Cracked-Top Troubleshooting',
        ],
      },
      {
        pageTag: 'Page 02 · Shell Physics',
        heading: 'The Ribbon Stage & Ruffled Feet',
        body: 'Visual cues for stopping macaronage at the exact second the batter flows like slow magma.',
        highlightBox: 'Bake Temp: 145°C · Maturation: 24 hrs Chilled · ₹69',
      },
    ],
  },
  {
    id: 'cupcakes-studio',
    orderIndex: 11,
    title: 'Cupcakes studio',
    subtitle: '5 Premium Bakery-Style Cupcakes · Little Cakes. Extraordinary Flavours.',
    categories: ['Cake Fundamentals', 'Pastry'],
    category: 'Cake Fundamentals · Pastry',
    coverImage: '/assets/ebooks/cupcake-studio.jpg',
    priceInr: 69,
    priceUsd: '$0.99',
    pages: 16,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Cupcakes studio presents five bakery-style cupcakes—Black Forest, Red Velvet Cream Cheese, Lemon Blueberry, Salted Caramel Chocolate, and Pistachio Rose—with stable piping frostings for 69 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 5 Studio Cupcakes',
        heading: 'Little Cakes. Extraordinary Flavours.',
        body: 'Bake level, dome-free plush cupcakes paired with heat-stable buttercreams, compote cores, and dramatic piping swirls.',
        bullets: [
          'Black Forest Cherry Cupcake',
          'Red Velvet Cream Cheese Cupcake',
          'Lemon Blueberry & Pistachio Rose Cupcakes',
          'Salted Caramel Dark Chocolate Cupcake',
        ],
      },
      {
        pageTag: 'Page 02 · Piping & Cores',
        heading: 'No-Peel Liners & Stable Swirls',
        body: 'Discover why cupcake liners detach after cooling and how to stabilize cream cheese frosting in warm climates.',
        highlightBox: '5 Cupcake + Frosting Pairings · 16 Pages · ₹69',
      },
    ],
  },
  {
    id: 'millets-baking',
    orderIndex: 12,
    title: 'Millets Baking',
    subtitle: '5 Wholesome & Delicious Millet Bakes · Ragi, Jowar, Bajra & Foxtail.',
    categories: ['Cake Fundamentals', 'Cookie Lab', 'Pastry'],
    category: 'Cake Fundamentals · Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/millets-baking.jpg',
    priceInr: 69,
    priceUsd: '$0.99',
    pages: 16,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Millets Baking transforms nutritious ragi, jowar, and foxtail millet into five soft, zero-grittiness cakes, muffins, and cookies for 69 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Wholesome Grains',
        heading: '5 Wholesome & Delicious Bakes',
        body: 'Eliminate dryness and earthy bitterness in gluten-free millet baking with proper hydration resting and fat pairing.',
        bullets: [
          'Ragi Double Chocolate Fudge Cake',
          'Jowar Banana Walnut Muffins',
          'Foxtail Millet Orange Almond Loaf',
          'Multi-Millet Choco-Chip Cookies & Jaggery Tea Cake',
        ],
      },
      {
        pageTag: 'Page 02 · Millet Hydration',
        heading: 'Resting Batter for Plush Crumb',
        body: 'Allowing millet flours a 15-minute hydration rest before baking softens starch granules for a bakery-soft bite.',
        highlightBox: '100% Refined-Flour Free · 5 Recipes · ₹69',
      },
    ],
  },
  {
    id: 'dry-cake-collection',
    orderIndex: 13,
    title: 'Dry cake collection',
    subtitle: '5 Classic & Premium Tea Cakes · Simple Slices. Beautiful Flavours.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/dry-cake-collection.jpg',
    priceInr: 69,
    priceUsd: '$0.99',
    pages: 10,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Dry cake collection features five classic and premium tea cakes: Classic Butter Pound Cake, Orange Almond Tea Cake, Marble Tea Cake, Coffee Walnut Dry Cake, and Cranberry Pistachio Loaf Cake. Ten pages delivered as a PDF on WhatsApp for 69 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · About This eBook',
        heading: 'Simple Slices. Beautiful Flavours.',
        body: 'Discover the timeless charm of homemade tea cakes! From a classic butter pound cake to aromatic coffee walnut and elegant cranberry pistachio loaf cake, this collection celebrates traditional and premium dry cakes—perfect for tea-time treats, homemade gifting, bakery counters, and everyday baking.',
        highlightBox:
          'Format: Digital Mini Ebook (PDF shared on WhatsApp) · 10 Pages · 5 Recipes · Eggless (With Egg Versions)',
      },
      {
        pageTag: 'Page 02 · Inside This Collection',
        heading: '5 Chapters Included',
        body: 'Learn to prepare beautifully textured cakes with balanced flavours and detailed baking instructions.',
        bullets: [
          '1. Classic Butter Pound Cake',
          '2. Orange Almond Tea Cake',
          '3. Marble Tea Cake',
          '4. Coffee Walnut Dry Cake',
          '5. Cranberry Pistachio Loaf Cake',
        ],
      },
      {
        pageTag: 'Page 03 · What You’ll Get',
        heading: 'Complete Baker’s Dossier',
        body: 'Make every tea-time special with CRUMB THEORY — Where Baking Meets Knowledge.',
        bullets: [
          '5 premium tea cake recipes with accurate ingredient measurements',
          'Step-by-step preparation methods & cake-batter mixing techniques',
          'Baking temperatures, timings & texture finishing tips',
          'Storage and troubleshooting guidance (PDF via WhatsApp)',
        ],
      },
    ],
  },
  {
    id: 'baked-bars-and-treats',
    orderIndex: 14,
    title: 'BAKED BARS & TREATS',
    subtitle: '10 Premium Bakery-Style Bars & Treats · Small Bites. Extraordinary Indulgence.',
    categories: ['Chocolate', 'Pastry'],
    category: 'Chocolate · Pastry',
    coverImage: '/assets/ebooks/baked-bars-and-treats.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 24,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'BAKED BARS and TREATS delivers ten slab-baked cafe squares including caramel shortbread millionaire bars, lemon curd bars, raspberry crumble squares, and nut florentines for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Café Squares',
        heading: 'Small Bites. Extraordinary Indulgence.',
        body: 'High-margin, easy-to-portion bakery traybakes designed for gifting hampers, coffee counters, and dessert tables.',
        bullets: [
          'Millionaire Salted Caramel & Chocolate Bars',
          'Zesty Lemon Curd Shortbread Squares',
          'Raspberry Almond Crumble & Pistachio Baklava Bars',
          'Dark Chocolate Florentines & Espresso Biscotti',
        ],
      },
      {
        pageTag: 'Page 02 · Clean Slicing',
        heading: 'Razor-Sharp Café Portions',
        body: 'Chilling temperatures and parchment sling methods for neat, crumb-free square cutting every time.',
        highlightBox: '10 Traybake Creations · 24 Pages · ₹99',
      },
    ],
  },
  {
    id: 'breakfast-and-brunch',
    orderIndex: 15,
    title: 'BREAKFAST & BRUNCH',
    subtitle: '10 Delicious Bakery Breakfast & Brunch Creations · Beautiful Mornings Begin with Baking.',
    categories: ['Cookie Lab', 'Pastry'],
    category: 'Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/breakfast-and-brunch.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 24,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'BREAKFAST and BRUNCH features ten morning bakery favorites including cinnamon swirl rolls, buttermilk scones, blueberry coffee cake, savoury galettes, and baked French toast for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Morning Bakes',
        heading: 'Beautiful Mornings Begin with Baking',
        body: 'Fill your kitchen with warm bakery aroma—from flaky tender scones and glazed cinnamon buns to golden fruit crumbles.',
        bullets: [
          'Soft Cream-Cheese Glazed Cinnamon Rolls',
          'Flaky Buttermilk & Berry Cream Scones',
          'Streusel Coffee Cake & Overnight Brioche Bake',
          'Herb & Ricotta Breakfast Galettes & Muffins',
        ],
      },
      {
        pageTag: 'Page 02 · Make-Ahead Guide',
        heading: 'Overnight Cold-Proofing Tips',
        body: 'Prep dough the night before so you can slide freshly risen brunch bakes straight into a morning oven.',
        highlightBox: '10 Brunch Recipes · Make-Ahead Schedule · ₹99',
      },
    ],
  },
  {
    id: 'french-patisserie',
    orderIndex: 16,
    title: 'French patisserie',
    subtitle: '10 Elegant French Patisserie Creations · A Taste of Paris. A Passion for Baking.',
    categories: ['Pastry'],
    category: 'Pastry',
    coverImage: '/assets/ebooks/french-patisserie.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 26,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'French patisserie teaches ten classic Parisian creations including chocolate éclairs, Paris-Brest, choux au craquelin, brown-butter madeleines, financiers, and Parisian flan for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Parisian Classics',
        heading: 'A Taste of Paris at Home',
        body: 'Master choux pastry steam puffing, nutty brown-butter financiers, hump-backed lemon madeleines, and glossy pastry creams.',
        bullets: [
          'Chocolate & Vanilla Bean Éclairs',
          'Hazelnut Praline Paris-Brest & Choux Craquelin',
          'Brown-Butter Madeleines & Raspberry Financiers',
          'Parisian Vanilla Flan & Opera Chocolate Slice',
        ],
      },
      {
        pageTag: 'Page 02 · Choux Science',
        heading: 'Hollow Steam-Puffed Shells',
        body: 'Exact panade drying cues and oven-venting techniques so choux shells stay crisp without collapsing.',
        highlightBox: '10 French Creations · 26 Illustrated Pages · ₹99',
      },
    ],
  },
  {
    id: 'savory-baking',
    orderIndex: 17,
    title: 'Savory baking',
    subtitle: 'The Savoury Baking Collection · 10 Delicious Savoury Bakery Creations.',
    categories: ['Pastry'],
    category: 'Pastry',
    coverImage: '/assets/ebooks/savory-baking.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 24,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Savory baking brings ten artisan savoury bakery dishes—vegetable pot pies, caramelized onion quiches, herb galettes, stuffed braided bread, and cheesy pastry puffs—for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Savoury Bakes',
        heading: 'The Art of Rustic & Flavourful Baking',
        body: 'Go beyond sweets with crisp buttery crusts, herb-infused doughs, and comforting café-style savoury bakes.',
        bullets: [
          'Flaky Creamy Vegetable Pot Pie',
          'Caramelized Onion & Spinach Eggless Quiche',
          'Roasted Tomato & Pesto Rustic Galette',
          'Garlic Cheese Babka & Herbed Focaccia Tarts',
        ],
      },
      {
        pageTag: 'Page 02 · Crisp Bottoms',
        heading: 'Blind-Baking & Zero Soggy Bases',
        body: 'How lower-rack heat conduction and pastry weights guarantee golden, flaky crusts under moist savoury fillings.',
        highlightBox: '10 Savoury Recipes · 24 Pages · ₹99',
      },
    ],
  },
  {
    id: 'christmas-cookies-collection',
    orderIndex: 18,
    title: 'Christmas cookies collection',
    subtitle: 'The Christmas Cookies & Desserts · 5 Festive Treats & Sweet Creations.',
    categories: ['Cookie Lab'],
    category: 'Cookie Lab',
    coverImage: '/assets/ebooks/christmas-cookies-collection.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 16,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Christmas cookies collection packs five festive gifting classics—Gingerbread Cookies, Chocolate Crinkle Cookies, Christmas Butter Shortbread, Chocolate Rum Balls, and Fruit and Nut Brownies—for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 5 Festive Treats',
        heading: 'Bake · Learn · Gift · Celebrate',
        body: 'Holiday cookie-box favourites tested in both regular and eggless versions with packaging and shelf-life charts.',
        bullets: [
          '01. Spiced Gingerbread Cookies',
          '02. Snow-Dusted Chocolate Crinkle Cookies',
          '03. Christmas Butter Shortbread Stars',
          '04. Chocolate Rum Balls & 05. Fruit & Nut Brownies',
        ],
      },
      {
        pageTag: 'Page 02 · Festive Gifting',
        heading: 'Zero-Spread Cutout Dough',
        body: 'Roll, chill, and bake sharp holiday cookie shapes that hold intricate edges and crisp royal icing.',
        highlightBox: 'Regular & Eggless Options · 5 Festive Recipes · ₹99',
      },
    ],
  },
  {
    id: 'christmas-cake-collection',
    orderIndex: 19,
    title: 'Christmas cake collection',
    subtitle: 'The Christmas Plum Cake · Rich, Moist & Beautifully Spiced Festive Classics.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/christmas-cake-collection.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 14,
    recipesCount: 5,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Christmas cake collection teaches authentic dark-caramelized plum cake with both non-alcoholic orange-juice soaking and traditional spiced fruit methods for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Festive Plum Cakes',
        heading: 'A Traditional Festive Baking Classic',
        body: 'Master homemade burnt-sugar caramel syrup, warm Christmas spice blends, and plump soaked dry fruits that never sink.',
        bullets: [
          'Non-Alcoholic Orange-Juice Soaked Plum Cake',
          'Classic Spiced Rum & Treacle Fruit Cake',
          'Quick 2-Hour Instant Soak Method',
          'Holiday Loaf Packaging & Maturing Guide',
        ],
      },
      {
        pageTag: 'Page 02 · Fruit Suspension',
        heading: 'Evenly Distributed Fruits & Deep Hue',
        body: 'Learn the exact dark-caramel temperature point for a rich mahogany crumb without burnt bitterness.',
        highlightBox: 'Includes Quick-Soak & Traditional Methods · ₹99',
      },
    ],
  },
  {
    id: 'beyond-the-brownie',
    orderIndex: 20,
    title: 'Beyond the brownie',
    subtitle: '21 Signature Recipes · Brownies, Blondies & Brookies for Home Bakers & Entrepreneurs.',
    categories: ['Cake Fundamentals', 'Chocolate'],
    category: 'Cake Fundamentals · Chocolate',
    coverImage: '/assets/ebooks/beyond-the-brownie.jpg',
    priceInr: 199,
    priceUsd: '$2.49',
    pages: 38,
    recipesCount: 21,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Beyond the brownie is our bestselling 21-recipe guide to shiny crinkle-top brownies, blondies, and brookies—including maida-free flour charts and home-bakery slab pricing—for 199 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 21 Signature Bakes',
        heading: 'The Signature Collection of Extraordinary Bakes',
        body: 'A complete brownie, blondie, and brookie encyclopedia engineered for papery glossy crinkle tops and dense fudgy centers.',
        bullets: [
          'Double Dark Couverture & Tiramisu Brownies',
          'Matcha White Chocolate & Red Velvet Swirl Brownies',
          'Biscoff, Pecan Caramel & S’mores Blondies',
          'Bakery-Style Brookie Slabs + Maida-Free Flour Guide',
        ],
      },
      {
        pageTag: 'Page 02 · Crinkle-Top Physics',
        heading: 'Engineering the Glossy Paper Crust',
        body: 'Dissolving fine sugar completely into warm butter and melted couverture creates a delicate micro-meringue sheen as the surface sets.',
        highlightBox: '21 Signature Recipes · 38 Pages · ₹199',
      },
    ],
  },
  {
    id: 'premium-celebration-cakes',
    orderIndex: 21,
    title: 'Premium Celebration Cakes',
    subtitle: '10 Elegant & Decadent Layer Cake Recipes · The Art of Extraordinary Cakes.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/premium-celebration-cakes.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 28,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Premium Celebration Cakes teaches ten showstopping layered celebration cakes including Belgian Chocolate Truffle, Classic Opera, Rasmalai Tres Leches, and Berry Mascarpone Gateau for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Showstopper Cakes',
        heading: 'The Art of Extraordinary Layer Cakes',
        body: 'Build tall, sharp-edged celebration cakes with balanced sponge-to-filling ratios, compotes, and glossy mirror finishes.',
        bullets: [
          'Belgian Dark Chocolate Truffle & Opera Torte',
          'Vanilla Bean Strawberry & Pistachio Berry Gateau',
          'Hazelnut Praline Crunch & Caramelized Pineapple Upside-Down',
          'Crumb-Coating, Stacking & Clean Ganache Sharpening',
        ],
      },
      {
        pageTag: 'Page 02 · Structural Layering',
        heading: 'Zero-Bulge Tall Cakes',
        body: 'Learn piping-dam borders, sugar-syrup soak ratios, and chilling stages for razor-sharp patisserie frosting.',
        highlightBox: '10 Curated Layer Cakes · 28 Pages · ₹99',
      },
    ],
  },
  {
    id: 'cafe-style-baked-desserts',
    orderIndex: 22,
    title: 'Café-Style Baked Desserts',
    subtitle: '10 Classic Desserts from Around the World · A Little Taste of the World’s Finest Cafés.',
    categories: ['Cake Fundamentals', 'Cookie Lab', 'Pastry'],
    category: 'Cake Fundamentals · Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/cafe-style-baked-desserts.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 26,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Café-Style Baked Desserts unlocks ten iconic café favourites including Pastel de Nata, Crème Brûlée, Sticky Toffee Pudding, Canelés, and Berry Clafoutis for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Café Icons',
        heading: 'A Taste of the World’s Finest Cafés',
        body: 'Recreate sought-after coffeehouse bakes with crisp caramelized edges, silky custards, and molten sauces.',
        bullets: [
          'Portuguese Pastel de Nata & Vanilla Crème Brûlée',
          'Sticky Toffee Pudding & Caramelized Canelés',
          'French Cherry Clafoutis & Almond Frangipane Cake',
          'Warm Chocolate Lava Fondant & Spiced Pear Tart',
        ],
      },
      {
        pageTag: 'Page 02 · Service Plating',
        heading: 'Reheating & Caramelizing to Order',
        body: 'Café prep workflows so you can bake ahead and finish desserts warm and crisp right before serving.',
        highlightBox: '10 Café Creations · 26 Pages · ₹99',
      },
    ],
  },
  {
    id: 'tarts-and-pies',
    orderIndex: 23,
    title: 'Tarts & Pies',
    subtitle: 'The Tarts & Pies Collection · 10 Elegant Sweet & Savoury Tart Recipes.',
    categories: ['Cookie Lab', 'Pastry'],
    category: 'Cookie Lab · Pastry',
    coverImage: '/assets/ebooks/tarts-and-pies.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 26,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Tarts and Pies teaches crisp pâte sucrée and flaky pie crusts paired with ten fillings including zesty lemon tart, dark chocolate ganache tart, fruit custard tarts, and lattice apple pie for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Artisan Tarts',
        heading: 'The Art of Buttery Crusts & Luscious Fillings',
        body: 'Master shrink-free sweet shortcrust (pâte sucrée), chocolate tart shells, and flaky laminated pie dough.',
        bullets: [
          'Classic French Lemon Curd Tart',
          'Silky Dark Chocolate & Hazelnut Ganache Tart',
          'Fresh Berry Pastry-Cream & Caramelized Pecan Tarts',
          'Golden Lattice Apple Pie & Savoury Herb Quiche',
        ],
      },
      {
        pageTag: 'Page 02 · Crust Mechanics',
        heading: 'Zero-Shrink Blind Baking',
        body: 'Cold-butter rubbing, freezing lined tart rings for 20 minutes, and docking keep walls crisp and tall.',
        highlightBox: '10 Tart & Pie Recipes · 26 Pages · ₹99',
      },
    ],
  },
  {
    id: 'viennoiserie-and-puff-pastry',
    orderIndex: 24,
    title: 'Viennoiserie & Puff Pastry',
    subtitle: '10 Classic & Premium Laminated Pastry Recipes · Honeycomb Croissants & Danishes.',
    categories: ['Pastry', 'Techniques'],
    category: 'Pastry · Techniques',
    coverImage: '/assets/ebooks/viennoiserie-puff-pastry.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 28,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Viennoiserie and Puff Pastry guides you step by step through home butter lamination for ten flaky bakes including croissants, pain au chocolat, palmiers, fruit danishes, and kouign-amann for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Laminated Classics',
        heading: 'Shattering Layers & Honeycomb Crumb',
        body: 'Visual fold diagrams for single and double turns make true French lamination achievable even in warm kitchens.',
        bullets: [
          'Classic Butter Croissants & Pain au Chocolat',
          'Caramelized Palmiers & Apricot Cream Danishes',
          'Breton Kouign-Amann & Cinnamon Morning Buns',
          'Savoury Spinach-Feta Puffs & Cheese Straws',
        ],
      },
      {
        pageTag: 'Page 02 · Butter Plasticity',
        heading: 'The 14°C Lamination Sweet Spot',
        body: 'Matching butter-block malleability to dough temperature prevents shattering and butter leakage in the oven.',
        highlightBox: '27 Crisp Butter Layers · 10 Recipes · ₹99',
      },
    ],
  },
  {
    id: 'artisan-bread',
    orderIndex: 25,
    title: 'Artisan bread',
    subtitle: 'The Artisan Bread Collection · 10 Artisan Bread Recipes from Around the World.',
    categories: ['Pastry', 'Techniques'],
    category: 'Pastry · Techniques',
    coverImage: '/assets/ebooks/artisan-bread.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 28,
    recipesCount: 10,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Artisan bread covers ten rustic crusty loaves from around the world—country boule, blistered ciabatta, braided challah, olive focaccia, and cinnamon walnut swirl loaf—for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 10 Global Loaves',
        heading: 'The Art of Handcrafted Bread',
        body: 'Develop blistered crackling crusts and open, custardy crumbs using slow cold fermentation and simple home-oven steam trays.',
        bullets: [
          'Crusty Country Boule & Open-Crumb Ciabatta',
          'Golden Braided Challah & Japanese Shokupan',
          'Cherry Tomato Rosemary Focaccia & Seeded Rye',
          'Swirled Cinnamon Raisin & Garlic Herb Loaves',
        ],
      },
      {
        pageTag: 'Page 02 · Oven Spring',
        heading: 'Scoring & Steam Techniques',
        body: 'Learn 45-degree blade scoring and ice-tray steam bursts for dramatic bakery ear expansion.',
        highlightBox: '10 Artisan Breads · Hydration Charts · ₹99',
      },
    ],
  },
  {
    id: 'sponge-cake',
    orderIndex: 26,
    title: 'Sponge cake',
    subtitle: 'The Sponge Cake Book · Complete Guide to Soft, Moist & Stable Sponge Cakes.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/sponge-cake.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 20,
    recipesCount: 4,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Sponge cake—The Sponge Cake Book—teaches four foundational bakery sponges including vanilla, chocolate truffle, red velvet, and butter sponge with troubleshooting for sinking and doming for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · 4 Core Sponges',
        heading: 'Soft, Moist & Stable Celebration Bases',
        body: 'Every tall frosted cake begins with a resilient, springy, ultra-moist sponge that slices cleanly without crumbling.',
        bullets: [
          'Classic Vanilla Bakery Sponge',
          'Velvet Dark Chocolate Truffle Sponge',
          'True Cocoa Red Velvet Sponge',
          'Rich Butter & Oil-Balanced Celebration Base',
        ],
      },
      {
        pageTag: 'Page 02 · Troubleshooting',
        heading: 'Preventing Center Sink & Cracks',
        body: 'Calibrating leavening pH and keeping oven doors closed through 75% bake time preserves internal vapor pressure.',
        highlightBox: 'Recipes · Techniques · Baking Science · Troubleshooting · ₹99',
      },
    ],
  },
  {
    id: 'healthy-baking-guide',
    orderIndex: 27,
    title: 'Healthy baking guide',
    subtitle: 'No Maida · No Refined Sugar · 27 Pages of Wholesome Home Baking.',
    categories: ['Cake Fundamentals'],
    category: 'Cake Fundamentals',
    coverImage: '/assets/ebooks/healthy-baking.jpg',
    priceInr: 99,
    priceUsd: '$1.29',
    pages: 27,
    recipesCount: 6,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Healthy baking guide is a 27-page maida-free and refined-sugar-free manual covering atta chocolate cake, ragi cake, jowar cake, dates walnut loaf, banana cake, and natural sweeteners for 99 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Wholesome Formulas',
        heading: 'Delicious Cakes. Better Ingredients. Smarter Baking.',
        body: 'Learn how natural sweeteners like dates, jaggery, and coconut sugar hydrate whole-grain flours without turning dense or dry.',
        bullets: [
          'Atta Chocolate Cake & Ragi Fudge Cake',
          'Jowar Spiced Cake & Dates & Walnut Loaf',
          'Reduced-Sugar Banana Cake & Sweetener Guide',
          'The Science of a Soft Whole-Grain Cake',
        ],
      },
      {
        pageTag: 'Page 02 · Ingredient Science',
        heading: 'Understanding Natural Sweeteners',
        body: 'Compare moisture, browning speed, and acidity across jaggery, date paste, maple, and coconut sugar.',
        highlightBox: '27 Illustrated Pages · 100% No Maida · No Refined Sugar · ₹99',
      },
    ],
  },
  {
    id: 'nankhatayi',
    orderIndex: 28,
    title: 'Nankhatayi',
    subtitle: 'The Nankhatai E-Book · Complete Visual Guide to Traditional Indian Shortbread Cookies.',
    categories: ['Cookie Lab'],
    category: 'Cookie Lab',
    coverImage: '/assets/ebooks/nankhatayi.jpg',
    priceInr: 29,
    priceUsd: '$0.49',
    pages: 10,
    recipesCount: 4,
    format: 'PDF · WhatsApp',
    language: 'English',
    voiceSummary:
      'Nankhatayi is our introductory visual guide to traditional melt-in-the-mouth Indian shortbread cookies with authentic ghee creaming, crackled tops, and pistachio saffron flavours for just 29 rupees.',
    spreads: [
      {
        pageTag: 'Page 01 · Traditional Shortbread',
        heading: 'Melt-in-the-Mouth Bakery Nankhatai',
        body: 'Achieve iconic delicate cracks, golden bottoms, and a snowy melt-in-the-mouth texture using clarified ghee, besan, and semolina.',
        bullets: [
          'Classic Cardamom & Pistachio Nankhatai',
          'Saffron Almond Festive Nankhatai',
          'Whole-Wheat Atta & Chocolate Nankhatai',
          'Common Spread & Hard-Cookie Troubleshooting',
        ],
      },
      {
        pageTag: 'Page 02 · Ghee Creaming',
        heading: 'Semi-Solid Ghee Aeration',
        body: 'Whipping semi-solid ghee (never melted liquid) with powdered sugar traps micro-air pockets for airy crispness.',
        highlightBox: 'Introductory Offer: ₹29 Only · Instant WhatsApp PDF',
      },
    ],
  },
  {
    id: 'basque-cheesecake-ebook',
    orderIndex: 29,
    title: 'The Basque Cheesecake Collection (Free Ebook)',
    subtitle: 'The Art of the Perfectly Burnt Cheesecake · Complimentary Digital Edition.',
    categories: ['Cake Fundamentals', 'Baking Science'],
    category: 'Cake Fundamentals · Baking Science',
    coverImage: '/assets/ebooks/cheesecake-collection.jpg',
    priceInr: 0,
    priceUsd: 'FREE',
    isFree: true,
    pages: 14,
    recipesCount: 3,
    format: 'PDF · Instant + WhatsApp',
    language: 'English',
    voiceSummary:
      'The Basque Cheesecake Collection is our complimentary digital ebook teaching eggless cream cheese emulsion physics, the 220 degree caramelization curve, and overnight setting for a molten custard center.',
    spreads: [
      {
        pageTag: 'Chapter 01 · Emulsion Physics',
        heading: 'Cream Cheese Emulsion Physics',
        body: 'Why cold cream cheese creates grainy pockets—and how tempering to exactly 22°C before low-shear paddling yields a mirror-smooth batter without trapping destructive air bubbles.',
        highlightBox: 'Fat-to-Liquid Ratio: 1.9 : 1 · Target Batter Temp: 21°C',
      },
      {
        pageTag: 'Chapter 02 · Oven Curve',
        heading: 'The 220°C Caramelization Curve',
        body: 'Understanding the exact 6-minute window between golden amber and deeply blistered Basque mahogany—where bittersweet caramel notes balance rich dairy sweetness.',
        highlightBox: 'Deck Heat: 220°C · Core Pull Temp: 68°C – 70°C',
      },
      {
        pageTag: 'Chapter 03 · Chilling & Slicing',
        heading: 'Overnight Set & Patisserie Cuts',
        body: 'An 8-hour cold rest sets the eggless starch-casein matrix into a spoon-soft luxury slice. Dip a thin blade in hot water and wipe dry between every single cut.',
        highlightBox: 'Ambient Rest: 2 hrs · Cold Set: 8–12 hrs at 4°C',
      },
    ],
  },
];
