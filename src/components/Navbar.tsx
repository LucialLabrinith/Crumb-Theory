import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { CrumbTheorySeal } from './CrumbTheorySeal';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', id: 'top' },
  { label: 'Recipe Library', id: 'ebook' },
  { label: 'About', id: 'science' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Enquiry', id: 'enquiry' },
];

export function Navbar({ onNavigateSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAF6F0]/86 backdrop-blur-xl border-b border-[#6E1E2A]/12 shadow-[0_8px_30px_-18px_rgba(36,19,21,0.16)]'
          : 'bg-[#FAF6F0]/72 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup (single-line) */}
        <button
          type="button"
          onClick={() => handleNavClick('top')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] rounded-full pr-2"
        >
          <CrumbTheorySeal
            size={42}
            className="transition-transform duration-500 group-hover:rotate-[360deg]"
          />
          <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.06em] text-[#6E1E2A] whitespace-nowrap shrink-0">
            CRUMB THEORY
          </span>
        </button>

        {/* Zone 2: Clean single-line typography navigation links with Gold Sparkle Transitions */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#241315]/80"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNavClick(link.id)}
              className="relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#6E1E2A] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#C59B43] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:text-[#6E1E2A]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('community')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF6F0] bg-[#6E1E2A] rounded-full shadow-[0_10px_24px_-12px_rgba(110,30,42,0.7)] hover:bg-[#541520] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
          >
            Join Free Class
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#241315] hover:bg-[#F3ECE1] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile Navigation"
            className="md:hidden border-t border-[#6E1E2A]/10 bg-[#FAF6F0]/95 backdrop-blur-xl px-5 py-4 flex flex-col gap-2"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className="py-2.5 text-left text-base font-medium text-[#241315] hover:text-[#6E1E2A] border-b border-[#6E1E2A]/8 last:border-b-0 cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('community')}
              className="mt-2 inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] rounded-full cursor-pointer"
            >
              Join Free Class
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
