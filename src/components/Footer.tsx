import { ArrowRight, Instagram, Lock, Mail, MessageCircle } from 'lucide-react';
import { CrumbTheorySeal, CrumbTheorySealSvg } from './CrumbTheorySeal';
import { OFFICIAL_LINKS } from '../data/crumbTheoryData';

interface FooterProps {
  onOpenOwnerPortal: () => void;
}

export function Footer({ onOpenOwnerPortal }: FooterProps) {
  return (
    <footer
      id="contact"
      className="relative z-10 border-t border-[#6E1E2A]/14 bg-[#F3ECE1]/95 text-[#241315]"
    >
      {/* Pre-Footer Brand Tagline Strip */}
      <div className="border-b border-[#6E1E2A]/10 bg-[#FAF6F0]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#3A2226]">
          <span className="font-serif italic text-[#241315]">
            Where Baking Meets Knowledge
          </span>
          <span className="text-[#C59B43]">·</span>
          <a
            href={OFFICIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#6E1E2A] hover:underline"
          >
            Instagram · @crumb_theory.in
          </a>
          <span className="text-[#C59B43]">·</span>
          <a
            href={OFFICIAL_LINKS.crumbChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#6E1E2A] hover:underline"
          >
            WhatsApp Channel
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#6E1E2A]/12">
          {/* Column 1: Brand Crest */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <CrumbTheorySeal size={56} />
              <div>
                <div className="font-serif text-xl font-semibold tracking-[0.06em] text-[#6E1E2A]">
                  CRUMB THEORY
                </div>
                <div className="text-xs font-medium tracking-[0.12em] uppercase text-[#3A2226]">
                  Where Baking Meets Knowledge
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#3A2226] max-w-sm leading-relaxed">
              100% eggless patisserie formulations, 29+ step-by-step digital baking guides,
              and science-led online &amp; offline workshops.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#241315]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#3A2226]">
              <li>
                <a href="#top" className="hover:text-[#6E1E2A] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#recipe-library" className="hover:text-[#6E1E2A] transition-colors">
                  Recipe Library
                </a>
              </li>
              <li>
                <a href="#science" className="hover:text-[#6E1E2A] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#6E1E2A] transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#enquiry" className="hover:text-[#6E1E2A] transition-colors">
                  Send Enquiry
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-[#241315]">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-[#3A2226]">
              <li>
                <a
                  href={OFFICIAL_LINKS.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#6E1E2A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#6E1E2A] shrink-0" />
                  <span>WhatsApp: {OFFICIAL_LINKS.whatsappDirectNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${OFFICIAL_LINKS.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#6E1E2A] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#6E1E2A] shrink-0" />
                  <span>{OFFICIAL_LINKS.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#6E1E2A] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#6E1E2A] shrink-0" />
                  <span>@crumb_theory.in</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Join Our Baking Community */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="font-serif text-base font-semibold text-[#241315]">
              Join Our Baking Community
            </h3>
            <p className="text-xs sm:text-sm text-[#3A2226] leading-relaxed">
              Follow the <strong className="text-[#241315]">CRUMB THEORY | Cooking And Baking Recipe Library</strong> channel on WhatsApp.
            </p>
            <a
              href={OFFICIAL_LINKS.crumbChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-md transition-all hover:-translate-y-0.5"
            >
              <span>Join WhatsApp Channel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Quiet Copyright Bar + Owner Portal Access + Seal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#3A2226]">
          <p>© 2026 CRUMB THEORY. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenOwnerPortal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF6F0] border border-[#6E1E2A]/22 text-[#6E1E2A] hover:bg-[#6E1E2A] hover:text-[#FAF6F0] font-semibold transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Owner Portal</span>
            </button>
            <span>Crafted for Eggless Baking Science</span>
            <CrumbTheorySealSvg size={32} className="opacity-85" />
          </div>
        </div>
      </div>
    </footer>
  );
}
