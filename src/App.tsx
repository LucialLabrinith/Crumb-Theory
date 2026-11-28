import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { RECIPES, RecipeItem } from './data/crumbTheoryData';
import type {
  GoldenDetailItem,
  PublicStorefrontData,
  SiteSettings,
} from './types/storefront';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { BreakAndCrumbReveal } from './components/BreakAndCrumbReveal';
import { CollectionsSection } from './components/CollectionsSection';
import { RecipeModal } from './components/RecipeModal';
import { GoldenDetailPageModal } from './components/GoldenDetailPageModal';
import { EbookSection } from './components/EbookSection';
import { ScienceWorkshopSection } from './components/ScienceWorkshopSection';
import { FaqSection } from './components/FaqSection';
import { EnquirySection } from './components/EnquirySection';
import { CommunityDashboard } from './components/CommunityDashboard';
import { OwnerPortalModal } from './components/OwnerPortalModal';
import { Footer } from './components/Footer';
import { PastryGuideMascot } from './components/PastryGuideMascot';
import { BackgroundChocolateFlow } from './components/ChocolateDripCascade';

const FALLBACK_SETTINGS: SiteSettings = {
  announcement:
    'Fresh Eggless Baking Science Batches & 29+ Digital PDF Guides Open Now',
  onlineBatchStatus: 'Enrollment Open · Live Weekend Cohort',
  offlineBatchStatus: 'Small-Group Studio Batch · Next Dates Open',
  nextWorkshopDate: 'Upcoming Weekend Live Intensive',
  contactNote:
    'Send us an enquiry directly below—our Crumb Theory founder replies personally on WhatsApp or Email.',
};

export default function App() {
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);
  const [goldenDetail, setGoldenDetail] = useState<GoldenDetailItem | null>(null);
  const [ownerPortalOpen, setOwnerPortalOpen] = useState(false);
  const [enquiryPrefill, setEnquiryPrefill] = useState<{
    topic: string;
    itemRef: string;
  } | null>(null);
  const [activeSection, setActiveSection] = useState<string>('top');

  // Live storefront data managed by the Owner Portal backend
  const [storefront, setStorefront] = useState<PublicStorefrontData>({
    customEbooks: [],
    siteSettings: FALLBACK_SETTINGS,
  });

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = (await res.json()) as PublicStorefrontData;
      setStorefront({
        customEbooks: Array.isArray(data.customEbooks) ? data.customEbooks : [],
        siteSettings: {
          ...FALLBACK_SETTINGS,
          ...(data.siteSettings || {}),
        },
      });
    } catch {
      // Keep fallback settings if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  // Smooth section navigation
  const handleNavigateSection = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleCloseRecipe = useCallback(() => {
    setSelectedRecipe(null);
  }, []);

  const handleCloseGoldenDetail = useCallback(() => {
    setGoldenDetail(null);
  }, []);

  const handleCloseOwnerPortal = useCallback(() => {
    setOwnerPortalOpen(false);
  }, []);

  const handleEnquireFromGoldenPage = useCallback(
    (topic: string, itemRef: string) => {
      setGoldenDetail(null);
      setEnquiryPrefill({ topic, itemRef });
      window.setTimeout(() => {
        document.getElementById('enquiry')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 120);
    },
    []
  );

  // Track active section for the Voice Guide companion (no mid-page scroll sparkles)
  useEffect(() => {
    const sectionIds = [
      'top',
      'break-crumb',
      'collections',
      'ebook',
      'science',
      'faq',
      'enquiry',
      'community',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.25 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#241315] relative">
        {/* Continuous Outer-Margin Chocolate & Velvet Cream Behind Content with Readability Veil */}
        <BackgroundChocolateFlow />

        <Navbar onNavigateSection={handleNavigateSection} />

        <main className="relative z-10 flex-1">
          <HeroShowcase
            onOpenFeaturedRecipe={() => setSelectedRecipe(RECIPES[0])}
            onNavigateSection={handleNavigateSection}
            announcement={storefront.siteSettings.announcement}
          />

          {/* Interactive Real-Photo Break & Crumb Reveal Stage */}
          <BreakAndCrumbReveal />

          {/* 3D Photorealistic Bakery Creations & Cake Formulas + Golden Pages */}
          <CollectionsSection
            onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
            onOpenGoldenDetail={(item) => setGoldenDetail(item)}
          />

          {/* True 3D Opening Hardcover Books, Owner Editions & Complete 29-Book Library */}
          <EbookSection
            customEbooks={storefront.customEbooks}
            onOpenGoldenDetail={(item) => setGoldenDetail(item)}
          />

          {/* Baking Science Pillars & Online / Offline Workshops */}
          <ScienceWorkshopSection
            siteSettings={storefront.siteSettings}
            onOpenGoldenDetail={(item) => setGoldenDetail(item)}
          />

          <FaqSection />

          {/* Direct Persistent Enquiry Form (Delivered to Owner Portal Inbox) */}
          <EnquirySection
            siteSettings={storefront.siteSettings}
            prefill={enquiryPrefill}
            onClearPrefill={() => setEnquiryPrefill(null)}
          />

          {/* Official Crumb Theory Community Hub */}
          <CommunityDashboard />
        </main>

        <Footer onOpenOwnerPortal={() => setOwnerPortalOpen(true)} />

        {/* Interactive Cake Slice & Gram Scaler Modal */}
        <RecipeModal recipe={selectedRecipe} onClose={handleCloseRecipe} />

        {/* 3D-Opening Golden Folio Detail Page */}
        <GoldenDetailPageModal
          item={goldenDetail}
          onClose={handleCloseGoldenDetail}
          onEnquireItem={handleEnquireFromGoldenPage}
        />

        {/* Private Owner Portal (Special ID + Password Auth, Enquiries Inbox, Live Catalog & Settings) */}
        <OwnerPortalModal
          open={ownerPortalOpen}
          onClose={handleCloseOwnerPortal}
          onStorefrontUpdated={() => void refreshStorefront()}
        />

        {/* Floating Voice Guide Pill Player */}
        <PastryGuideMascot
          activeSection={activeSection}
          onNavigateSection={handleNavigateSection}
        />
      </div>
    </MotionConfig>
  );
}
