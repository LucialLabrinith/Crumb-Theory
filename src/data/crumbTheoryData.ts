import heroBasqueImg from '../assets/images/hero_basque_cheesecake_1795807076356.jpg';
import heroCheesecakePourImg from '../assets/images/hero_cheesecake_pour_1795813408033.jpg';
import realBreadWholeImg from '../assets/images/real_bread_whole_loaf_1795813407529.jpg';
import realBreadCrumbImg from '../assets/images/real_bread_honeycomb_crumb_1795813410039.jpg';
import realCroissantImg from '../assets/images/real_butter_croissant_1795813409932.jpg';
import realMacaronsImg from '../assets/images/real_french_macarons_1795813412582.jpg';
import realCupcakeImg from '../assets/images/real_swirl_cupcake_1795813411327.jpg';
import cardBasqueImg from '../assets/images/card_basque_collection_1795807078154.jpg';
import cardLemonImg from '../assets/images/card_lemon_tea_cake_1795807078510.jpg';
import cardChocoWalnutImg from '../assets/images/card_chocolate_walnut_cake_1795807079582.jpg';
import cardCinnamonAppleImg from '../assets/images/card_cinnamon_apple_cake_1795807081969.jpg';
import ebookBasquePortraitImg from '../assets/images/ebook_basque_portrait_1795807084315.jpg';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  note?: string;
}

export interface RecipeItem {
  id: string;
  title: string;
  collection: 'Basque Cheesecake' | 'Tea Cake Collection';
  collectionLabel: string;
  subtitle: string;
  description: string;
  image: string;
  accentType: 'berries' | 'lemon' | 'walnut' | 'apple';
  bakeTemp: string;
  bakeTime: string;
  baseYield: string;
  panSize: string;
  ingredients: Ingredient[];
  steps: string[];
  scienceNoteTitle: string;
  scienceNote: string;
  isFreeEbook?: boolean;
}

export interface SciencePillar {
  id: string;
  index: string;
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  explanation: string;
  keyTakeaway: string;
}

export interface WorkshopTrack {
  id: 'online' | 'offline';
  name: string;
  status: string;
  format: string;
  duration: string;
  batchSize: string;
  description: string;
  highlights: string[];
}

export interface EbookChapter {
  chapterNumber: string;
  title: string;
  readTime: string;
  excerpt: string;
  keyFormula: string;
  proTip: string;
}

export interface CommunityLink {
  id: string;
  title: string;
  category: 'whatsapp-group' | 'broadcast' | 'portal';
  categoryLabel: string;
  subtitle: string;
  description: string;
  url: string;
  displayUrl: string;
  actionLabel: string;
  memberSignal: string;
}

export const HERO_IMAGE = heroBasqueImg;
export const HERO_POUR_IMAGE = heroCheesecakePourImg;
export const EBOOK_COVER_IMAGE = ebookBasquePortraitImg;
export const BREAD_IMAGES = {
  whole: realBreadWholeImg,
  crumb: realBreadCrumbImg,
};
export const PATISSERIE_IMAGES = {
  croissant: realCroissantImg,
  macarons: realMacaronsImg,
  cupcake: realCupcakeImg,
};
export const CARD_IMAGES = {
  basque: cardBasqueImg,
  lemon: cardLemonImg,
  chocolateWalnut: cardChocoWalnutImg,
  cinnamonApple: cardCinnamonAppleImg,
};

export interface PatisserieShowcaseItem {
  id: string;
  title: string;
  category: string;
  priceTag: string;
  bakeSpec: string;
  description: string;
  image: string;
  ebookId: string;
}

export const PATISSERIE_SHOWCASE_ITEMS: PatisserieShowcaseItem[] = [
  {
    id: 'french-croissant',
    title: 'Laminated Butter Croissant',
    category: 'Viennoiserie · 27 Butter Layers',
    priceTag: '₹99 eBook',
    bakeSpec: '200°C · 18 mins',
    description:
      'Shatteringly crisp golden pastry shells with an airy, buttery honeycomb spiral inside—mastered through cold butter lock-in.',
    image: realCroissantImg,
    ebookId: 'viennoiserie-puff-pastry',
  },
  {
    id: 'french-macarons',
    title: 'Gourmet French Macarons',
    category: 'Cookie Lab · Almond Meringue',
    priceTag: '₹69 eBook',
    bakeSpec: '150°C · 15 mins',
    description:
      'Smooth glossy shells, delicate ruffled feet, and rich berry-chocolate ganache fillings built on calibrated macaronage folding.',
    image: realMacaronsImg,
    ebookId: 'the-macaroon-recipe',
  },
  {
    id: 'vanilla-drip-cupcake',
    title: 'Vanilla Bean Drip Cupcake',
    category: 'Cupcakes Studio · Ganache Drip',
    priceTag: '₹69 eBook',
    bakeSpec: '175°C · 19 mins',
    description:
      'Feather-light eggless vanilla crumb crowned with piped mascarpone buttercream, glossy dark chocolate drips, and hand-shaved curls.',
    image: realCupcakeImg,
    ebookId: 'cupcakes-studio',
  },
];

export const OFFICIAL_LINKS = {
  freeBakingClassGroup: 'https://chat.whatsapp.com/C1IQFSL4EctEeBxHnEn3wf',
  crumbCookingGroup:
    'https://chat.whatsapp.com/DlZwxXzfd9S4RpTeDIBYJa?s=cl&p=a&mlu=4&ilr=4&iam=2',
  crumbChannel: 'https://whatsapp.com/channel/0029VbEENrZICVfms7LOMY3s',
  website: 'https://crumb-theory.web.app',
  instagram: 'https://www.instagram.com/crumb_theory.in/',
  whatsappDirectNumber: '+91 92747 58814',
  whatsappDirectUrl: 'https://wa.me/919274758814',
  email: 'workryl07@gmail.com',
};

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I receive my Crumb Theory eBook after purchasing?',
    answer:
      'Every eBook is a beautifully formatted digital PDF shared directly with you on WhatsApp (+91 92747 58814) right after confirmation, so you can save and print it anytime.',
  },
  {
    question: 'Are the recipes eggless and measured in grams?',
    answer:
      'Yes! Crumb Theory specializes in 100% eggless tested baking science (with optional egg versions noted where relevant), calibrated in exact grams alongside baking temperatures and troubleshooting tips.',
  },
  {
    question: 'Can complete beginners follow the Recipe Library & Workshops?',
    answer:
      'Absolutely. Every guide explains the why behind mixing, emulsification, oven heat, and texture so beginners get reliable bakery-style results from their very first bake.',
  },
  {
    question: 'How do I join the Free Baking Class & WhatsApp Channel?',
    answer:
      'Use any Join WhatsApp Channel or Free Baking Class button on this page to enter our official CRUMB THEORY | Cooking And Baking Recipe Library community immediately.',
  },
];

export const RECIPES: RecipeItem[] = [
  {
    id: 'basque-cheesecake',
    title: 'The Basque Cheesecake Collection',
    collection: 'Basque Cheesecake',
    collectionLabel: 'Free Ebook · Eggless',
    subtitle: 'The Art of the Perfectly Burnt Cheesecake',
    description:
      'Deeply caramelized mahogany crust paired with an ultra-velvety molten vanilla custard core — perfected completely without eggs.',
    image: cardBasqueImg,
    accentType: 'berries',
    bakeTemp: '220°C',
    bakeTime: '28–32 min',
    baseYield: '1 × 6-inch cake',
    panSize: '6-inch deep round tin',
    isFreeEbook: true,
    ingredients: [
      { name: 'Full-Fat Cream Cheese', amount: 340, unit: 'g', note: 'Room temperature, 22°C' },
      { name: 'Sweetened Condensed Milk', amount: 150, unit: 'g', note: 'Primary structure & sweetness' },
      { name: 'Heavy Whipping Cream (35% fat)', amount: 180, unit: 'g', note: 'Chilled then tempered' },
      { name: 'Caster Sugar', amount: 45, unit: 'g', note: 'Accelerates surface caramelization' },
      { name: 'Cornstarch (Fine)', amount: 24, unit: 'g', note: 'Sifted for zero lumps' },
      { name: 'Fresh Lemon Juice', amount: 8, unit: 'ml', note: 'Tightens dairy casein network' },
      { name: 'Madagascar Vanilla Bean Paste', amount: 6, unit: 'g' },
      { name: 'Fine Sea Salt', amount: 2, unit: 'g' },
    ],
    steps: [
      'Preheat your oven to 220°C (top and bottom rods ON, no water bath) for 25 minutes so radiant wall heat stabilizes.',
      'Line a 6-inch deep cake tin with two overlapping crumpled parchment sheets rising 5 cm above the rim.',
      'Paddle-mix room-temperature cream cheese and caster sugar on low speed until glossy and completely free of micro-lumps.',
      'Stream in condensed milk, vanilla paste, and salt, scraping the bowl twice to prevent trapped air pockets.',
      'Whisk cornstarch into 40g of the heavy cream into a smooth slurry, then fold the slurry, remaining cream, and lemon juice into the batter.',
      'Pass through a fine-mesh sieve into the lined tin and bake 28–32 minutes until the surface blisters dark mahogany while the center still wobbles like set pudding.',
      'Cool completely at room temperature for 2 hours, then chill 8 hours overnight so the starch-casein gel sets into a luscious sliceable custard.',
    ],
    scienceNoteTitle: 'High-Heat Maillard & Starch-Casein Gelation',
    scienceNote:
      'In eggless Basque cheesecake, cornstarch gelatinizes around 82°C while lemon acidity tightens milk casein proteins, replacing egg coagulation. Baking at 220°C triggers rapid surface Maillard browning and sucrose caramelization before thermal conduction overcooks the interior—preserving a molten, custard-like core.',
  },
  {
    id: 'lemon-tea-cake',
    title: 'Lemon Tea Cake',
    collection: 'Tea Cake Collection',
    collectionLabel: 'The Tea Cake Collection · Eggless',
    subtitle: 'Bright Citrus Crumb with Translucent Glaze',
    description:
      'Feather-light eggless tea loaf perfumed with rubbed lemon zest, balanced curd acidity, and a crisp crackly citrus icing.',
    image: cardLemonImg,
    accentType: 'lemon',
    bakeTemp: '170°C',
    bakeTime: '38–42 min',
    baseYield: '1 × 8-inch loaf',
    panSize: '8 × 4 inch loaf tin',
    ingredients: [
      { name: 'All-Purpose Flour (Maida)', amount: 180, unit: 'g', note: 'Sifted twice' },
      { name: 'Caster Sugar', amount: 135, unit: 'g', note: 'Rubbed with zest' },
      { name: 'Thick Full-Fat Curd (Yogurt)', amount: 150, unit: 'g', note: 'Room temperature' },
      { name: 'Neutral Vegetable Oil', amount: 85, unit: 'g', note: 'Keeps crumb plush when cool' },
      { name: 'Whole Milk', amount: 60, unit: 'ml' },
      { name: 'Fresh Lemon Zest', amount: 12, unit: 'g', note: 'Finely microplaned' },
      { name: 'Fresh Lemon Juice', amount: 24, unit: 'ml' },
      { name: 'Baking Powder', amount: 5, unit: 'g' },
      { name: 'Baking Soda', amount: 2, unit: 'g' },
      { name: 'Icing Sugar (for Citrus Glaze)', amount: 75, unit: 'g', note: 'Whisked with 15ml lemon juice' },
    ],
    steps: [
      'Rub the fresh lemon zest directly into the caster sugar with your fingertips for 60 seconds until the sugar turns aromatic and pale yellow.',
      'Whisk thick curd, oil, and zest-infused sugar until emulsified into a ribbon-like cream.',
      'Sift flour, baking powder, baking soda, and a pinch of salt directly over the wet base.',
      'Alternate folding in the dry mix and warm milk using a gentle J-fold; add fresh lemon juice last right before panning.',
      'Pour into a parchment-lined 8 × 4 inch loaf pan and draw a thin line of softened butter down the center for an artisanal split dome.',
      'Bake at 170°C for 38–42 minutes until golden and a skewer exits with 2–3 moist crumbs.',
      'Brush with warm glaze once cooled to 45°C so the icing sets into a delicate translucent crust.',
    ],
    scienceNoteTitle: 'Essential Oil Extraction & Acid-Base Leavening',
    scienceNote:
      'Rubbing lemon zest into sugar ruptures citrus oil glands, coating sucrose crystals with volatile limonene compounds so fragrance survives oven heat. Pairing lactic acid in yogurt with fresh citric acid activates baking soda immediately upon mixing, producing fine CO2 micro-bubbles trapped by oil-coated gluten strands.',
  },
  {
    id: 'chocolate-walnut-tea-cake',
    title: 'Chocolate Walnut Tea Cake',
    collection: 'Tea Cake Collection',
    collectionLabel: 'The Tea Cake Collection · Eggless',
    subtitle: 'Velvety Dark Cocoa Sponge & Toasted Walnuts',
    description:
      'Rich Dutch-process cocoa crumb bloomed with hot espresso, folded with caramelized walnut halves and dark chocolate drizzle.',
    image: cardChocoWalnutImg,
    accentType: 'walnut',
    bakeTemp: '170°C',
    bakeTime: '42–46 min',
    baseYield: '1 × 8-inch loaf',
    panSize: '8 × 4 inch loaf tin',
    ingredients: [
      { name: 'All-Purpose Flour', amount: 165, unit: 'g' },
      { name: 'Dutch-Process Cocoa Powder', amount: 42, unit: 'g', note: '20–22% cocoa butter' },
      { name: 'Light Brown Sugar', amount: 145, unit: 'g', note: 'Adds molasses moisture' },
      { name: 'Buttermilk (Room Temp)', amount: 170, unit: 'ml' },
      { name: 'Neutral Oil', amount: 90, unit: 'g' },
      { name: 'Hot Brewed Espresso', amount: 65, unit: 'ml', note: 'Blooms cocoa aromatics' },
      { name: 'Toasted Kashmiri Walnuts', amount: 85, unit: 'g', note: 'Roughly chopped + dusted' },
      { name: 'Dark Chocolate (55% Couverture)', amount: 60, unit: 'g', note: 'For ganache drizzle' },
      { name: 'Baking Powder', amount: 4, unit: 'g' },
      { name: 'Baking Soda', amount: 3, unit: 'g' },
    ],
    steps: [
      'Toast walnuts at 160°C for 7 minutes to drive off moisture and unlock nutty pyrazines; cool and toss lightly with 1 teaspoon flour so they suspend evenly.',
      'Bloom the Dutch-process cocoa powder in hot brewed espresso into a glossy dark paste and cool for 5 minutes.',
      'Whisk brown sugar, neutral oil, and buttermilk until smooth, then whisk in the bloomed chocolate paste.',
      'Sift flour, baking powder, baking soda, and 2g salt over the bowl and fold just until no dry streaks remain.',
      'Fold in two-thirds of the toasted walnuts; transfer to a lined loaf tin and crown with the remaining halves.',
      'Bake at 170°C for 42–46 minutes until springy to the touch, cool completely, and finish with warm dark couverture drizzle.',
    ],
    scienceNoteTitle: 'Cocoa Starch Hydration & Nut Suspension Physics',
    scienceNote:
      'Cocoa powder absorbs nearly twice as much liquid as wheat flour because of its high starch and fiber content. Blooming cocoa in hot espresso gelatinizes those starches early while releasing fat-soluble flavor molecules; dusting toasted walnuts with dry flour increases surface friction so heavy nut pieces stay suspended throughout the loaf.',
  },
  {
    id: 'cinnamon-apple-tea-cake',
    title: 'Cinnamon Apple Tea Cake',
    collection: 'Tea Cake Collection',
    collectionLabel: 'The Tea Cake Collection · Eggless',
    subtitle: 'Caramelized Orchard Apples & Crisp Streusel',
    description:
      'Warm Ceylon cinnamon crumb generously studded with sautéed apple cubes and crowned with a buttery brown-sugar streusel.',
    image: cardCinnamonAppleImg,
    accentType: 'apple',
    bakeTemp: '175°C',
    bakeTime: '40–44 min',
    baseYield: '1 × 7-inch round',
    panSize: '7-inch round cake tin',
    ingredients: [
      { name: 'Firm Orchard Apples (Diced)', amount: 190, unit: 'g', note: '8mm cubes, lightly sautéed' },
      { name: 'All-Purpose Flour', amount: 175, unit: 'g' },
      { name: 'Golden Demerara Sugar', amount: 120, unit: 'g' },
      { name: 'Thick Yogurt / Curd', amount: 130, unit: 'g' },
      { name: 'Melted Cultured Butter', amount: 80, unit: 'g' },
      { name: 'Warm Whole Milk', amount: 55, unit: 'ml' },
      { name: 'Ceylon Cinnamon Powder', amount: 6, unit: 'g' },
      { name: 'Baking Powder', amount: 5, unit: 'g' },
      { name: 'Baking Soda', amount: 2, unit: 'g' },
      { name: 'Brown Sugar Streusel Mix', amount: 75, unit: 'g', note: 'Cold butter, flour, cinnamon' },
    ],
    steps: [
      'Sauté diced apples with 10g butter and a pinch of Ceylon cinnamon for 4 minutes to evaporate excess free moisture and concentrate pectin.',
      'Rub cold butter, flour, brown sugar, and cinnamon between your palms to form pea-sized streusel crumbs; chill while preparing batter.',
      'Whisk melted butter, demerara sugar, and room-temperature curd until velvety and unified.',
      'Sift flour, cinnamon, baking powder, baking soda, and salt into the wet mixture; gently fold with warm milk.',
      'Fold in the cooled sautéed apples so their juices stay locked inside each fruit piece.',
      'Spread into a lined 7-inch round pan, scatter chilled streusel across the entire crown, and bake at 175°C for 40–44 minutes.',
    ],
    scienceNoteTitle: 'Apple Moisture Control & Cold-Fat Streusel Crunch',
    scienceNote:
      'Raw apples release water vapor mid-bake, creating soggy pockets around fruit chunks. Pre-sautéing drives off ~20% free water and firms apple pectin before baking. Chilling the streusel keeps butter crystalline until oven heat exceeds 34°C, setting the flour shell into crisp golden clusters instead of melting flat.',
  },
];

export const SCIENCE_PILLARS: SciencePillar[] = [
  {
    id: 'emulsification',
    index: '01',
    title: 'Emulsification',
    summary: 'Binding fat, dairy, and water into a unified velvet batter without egg yolks.',
    metricLabel: 'Ideal Ingredient Temp',
    metricValue: '20–22°C',
    explanation:
      'Every stable cake batter is a delicate oil-in-water emulsion. When cold dairy meets warm fat, the emulsion breaks—producing greasy edges and dense tunnels. At Crumb Theory, we teach temperature-matched whisking and dairy-casein stabilization so your eggless batters hold air like classic French sponge.',
    keyTakeaway: 'Match cream cheese, curd, and milk temperatures within 2°C before creaming.',
  },
  {
    id: 'thermodynamics',
    index: '02',
    title: 'Oven Thermodynamics',
    summary: 'Mastering radiant heat, convection airflow, and exact Maillard timing.',
    metricLabel: 'Basque vs. Tea Cake',
    metricValue: '220°C / 170°C',
    explanation:
      'Home ovens swing ±18°C around their dial setting. Understanding radiant wall heat versus fan-assisted convection lets you engineer wildly different textures: gentle 170°C baking gives tea cakes tall, soft domes, whereas intense 220°C heat triggers dramatic burnt caramelization on Basque cheesecake before the custard over-sets.',
    keyTakeaway: 'Always verify deck temperature with an internal analog oven thermometer.',
  },
  {
    id: 'eggless-structure',
    index: '03',
    title: 'Eggless Structure',
    summary: 'Replacing egg albumen coagulation with starch, acid-leavening, and milk proteins.',
    metricLabel: 'Target Batter pH',
    metricValue: '5.4 – 6.2 pH',
    explanation:
      'Eggs perform three distinct jobs: foaming, emulsifying, and structural setting. Instead of relying on random swaps, we engineer each role independently—combining yogurt lactic acid with calibrated soda for lift, cornstarch or flour gelatinization for bounce, and milk proteins for clean slicing.',
    keyTakeaway: 'Balance acidic dairy against baking soda to eliminate metallic aftertastes.',
  },
  {
    id: 'crumb-texture',
    index: '04',
    title: 'Crumb Texture',
    summary: 'Controlling gluten networks, sugar hygroscopicity, and 72-hour tenderness.',
    metricLabel: 'Optimal Fold Strokes',
    metricValue: '16 – 20 folds',
    explanation:
      'Tenderness is a race between starch gelatinization and gluten cross-linking. Coating flour particles with liquid oil shortens gluten chains, while hygroscopic sugars (brown sugar, condensed milk) bind free water so your tea cakes stay plush and moist days after baking.',
    keyTakeaway: 'Stop folding the instant the last dry flour streak disappears.',
  },
];

export const WORKSHOP_TRACKS: WorkshopTrack[] = [
  {
    id: 'online',
    name: 'Online Masterclass',
    status: 'Enrolling Now',
    format: 'Live Interactive Zoom + HD Lifetime Replay',
    duration: '2-Day Weekend Intensive (3 hrs / day)',
    batchSize: 'Limited to 35 Bakers',
    description:
      'Cook alongside our chef-educators from your home oven. Includes exact gram formulas, oven calibration checklists, live troubleshooting, and direct WhatsApp mentorship.',
    highlights: [
      'Complete Eggless Tea Cake & Burnt Basque Science Handbook (PDF)',
      'Live temperature & batter consistency camera close-ups',
      'Direct Q&A and lifetime community group support',
    ],
  },
  {
    id: 'offline',
    name: 'Offline Hands-On Batch',
    status: 'Waitlist Open (Coming Soon)',
    format: 'In-Studio Benchwork & Sensory Tasting Lab',
    duration: 'Full-Day Studio Immersion (6 hours)',
    batchSize: 'Intimate 10-Baker Studio Cohort',
    description:
      'Step into our teaching kitchen for tactile, bench-side mastery. Feel batter viscosity firsthand, compare oven curves across live test bakes, and take home your entire pastry box.',
    highlights: [
      'Individual workstation with precision scales & deck ovens',
      'Side-by-side crumb forensics tasting across fat & pH variations',
      'Printed Crumb Theory Studio Dossier & signed completion certificate',
    ],
  },
];

export const EBOOK_CHAPTERS: EbookChapter[] = [
  {
    chapterNumber: 'Chapter 01',
    title: 'Cream Cheese Emulsion Physics',
    readTime: '4 min read',
    excerpt:
      'Why cold cream cheese creates grainy pockets—and how tempering to exactly 22°C before low-shear paddling yields a mirror-smooth batter without trapping destructive air bubbles.',
    keyFormula: 'Fat-to-Liquid Ratio: 1.9 : 1 | Target Batter Temp: 21°C',
    proTip: 'Never use a balloon whisk attachment on cream cheese; always use a flat paddle or silicone spatula.',
  },
  {
    chapterNumber: 'Chapter 02',
    title: 'The 220°C Caramelization Curve',
    readTime: '5 min read',
    excerpt:
      'Understanding the exact 6-minute window between golden amber and deeply blistered Basque mahogany—where bittersweet caramel notes balance rich dairy sweetness.',
    keyFormula: 'Deck Heat: 220°C | Core Pull Temp: 68°C – 70°C',
    proTip: 'Pull the tin when the outer 3 cm ring is firm and the center jiggles in one unified wave—not liquid ripples.',
  },
  {
    chapterNumber: 'Chapter 03',
    title: 'Overnight Chilling & Clean Patisserie Slicing',
    readTime: '3 min read',
    excerpt:
      'Fresh out of the oven, eggless Basque cheesecake is still setting its starch-casein matrix. An 8-hour cold rest transforms that fragile gel into a decadent, spoon-soft luxury slice.',
    keyFormula: 'Ambient Rest: 2 hrs | Cold Set: 8–12 hrs at 4°C',
    proTip: 'Dip a thin chef knife in hot water, wipe dry between every single cut, and serve at 14°C for peak creaminess.',
  },
];

export const COMMUNITY_LINKS: CommunityLink[] = [
  {
    id: 'free-baking-class',
    title: 'Free Baking Class Group',
    category: 'whatsapp-group',
    categoryLabel: 'WhatsApp Community',
    subtitle: 'Live Free Sessions & Recipe Drops',
    description:
      'Join our flagship WhatsApp baking classroom for free live masterclass alerts, eggless troubleshooting, and weekly formula breakdowns.',
    url: OFFICIAL_LINKS.freeBakingClassGroup,
    displayUrl: 'chat.whatsapp.com/C1IQFSL4EctEeBxHnEn3wf',
    actionLabel: 'Join Free Class',
    memberSignal: 'Open Enrollment',
  },
  {
    id: 'crumb-cooking-group',
    title: 'Crumb Cooking Group',
    category: 'whatsapp-group',
    categoryLabel: 'WhatsApp Group',
    subtitle: 'Interactive Baker & Culinary Circle',
    description:
      'Share your daily bakes, get real-time crumb feedback, swap ingredient sourcing tips, and learn alongside passionate home bakers.',
    url: OFFICIAL_LINKS.crumbCookingGroup,
    displayUrl: 'chat.whatsapp.com/DlZwxXzfd9S4RpTeDIBYJa',
    actionLabel: 'Enter Group',
    memberSignal: 'Active Daily',
  },
  {
    id: 'crumb-broadcast-channel',
    title: 'Crumb Cooking & Baking Channel',
    category: 'broadcast',
    categoryLabel: 'WhatsApp Channel',
    subtitle: 'Curated Notes, Tips & Announcements',
    description:
      'Follow our distraction-free broadcast channel for instant baking science infographics, ebook releases, and workshop dates.',
    url: OFFICIAL_LINKS.crumbChannel,
    displayUrl: 'whatsapp.com/channel/0029VbEENrZICVfms7LOMY3s',
    actionLabel: 'Follow Channel',
    memberSignal: 'Official Broadcast',
  },
  {
    id: 'crumb-instagram',
    title: 'Crumb Theory on Instagram',
    category: 'broadcast',
    categoryLabel: 'Instagram · @crumb_theory.in',
    subtitle: 'Visual Reels, Techniques & Ebooks',
    description:
      'Explore 96+ visual recipe reels, tea cake collection highlights, and DM directly to claim free baking education guides.',
    url: OFFICIAL_LINKS.instagram,
    displayUrl: 'instagram.com/crumb_theory.in',
    actionLabel: 'Follow @crumb_theory.in',
    memberSignal: '7,316+ Followers',
  },
  {
    id: 'crumb-website',
    title: 'Crumb Theory Official Web Portal',
    category: 'portal',
    categoryLabel: 'Official Website',
    subtitle: 'Direct Curriculum & Archive Link',
    description:
      'Bookmark and share our official Crumb Theory web home for quick access to recipe libraries, workshops, and study resources.',
    url: OFFICIAL_LINKS.website,
    displayUrl: 'crumb-theory.web.app',
    actionLabel: 'Visit Portal',
    memberSignal: 'crumb-theory.web.app',
  },
];
