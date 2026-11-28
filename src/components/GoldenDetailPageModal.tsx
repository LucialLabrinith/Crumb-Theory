import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  FlaskConical,
  MessageSquarePlus,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { GoldenDetailItem } from '../types/storefront';
import { voiceNarrator } from '../utils/voiceNarrator';
import { Pastry3DViewer } from './Pastry3DViewer';

interface GoldenDetailPageModalProps {
  item: GoldenDetailItem | null;
  onClose: () => void;
  onEnquireItem: (topic: string, itemRef: string) => void;
}

/**
 * 3D-Opening Full Golden Folio Detail Page.
 * Features a rich, full-bleed metallic gold background across the entire spread
 * with brushed gold-leaf sheen, embossed golden inner panels, and deep espresso/burgundy typography.
 */
export function GoldenDetailPageModal({
  item,
  onClose,
  onEnquireItem,
}: GoldenDetailPageModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [item, onClose]);

  const handleListen = () => {
    if (!item) return;
    const speech =
      item.voiceScript ||
      `${item.title}. ${item.subtitle}. ${item.description}`;
    voiceNarrator.speak(speech, undefined, item.title);
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 perspective-1400"
          role="dialog"
          aria-modal="true"
          aria-labelledby="golden-page-title"
        >
          {/* Warm Velvet-Gold Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#180A0C]/78 backdrop-blur-md"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(212,163,66,0.22) 0%, rgba(24,10,12,0.86) 68%)',
            }}
          />

          {/* 3D Opening Full Golden Folio Spread */}
          <motion.div
            initial={{ opacity: 0, rotateY: -36, rotateX: 6, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 28, scale: 0.92 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
            className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] shadow-[0_42px_110px_-18px_rgba(14,5,7,0.82)]"
          >
            {/* Outer Sculpted Antique-Gold Bezel */}
            <div
              className="rounded-[2rem] p-2 sm:p-2.5"
              style={{
                background:
                  'linear-gradient(135deg, #FFF0B6 0%, #D9A73F 25%, #8A5E14 50%, #F4D57C 76%, #A6741D 100%)',
              }}
            >
              {/* FULL GOLDEN METALLIC PAGE SURFACE */}
              <div
                className="relative rounded-[1.55rem] border border-[#6E470C]/45 text-[#1B0A0C] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(135deg, #F6DC8C 0%, #E5BA55 24%, #CE9A35 50%, #ECC86C 76%, #D6A43E 100%)',
                }}
              >
                {/* Luminous Gold-Leaf Specular Sheen & Brushed Foil Finish */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage: `
                      radial-gradient(circle at 14% 12%, rgba(255,248,214,0.52) 0%, rgba(255,248,214,0) 44%),
                      radial-gradient(circle at 86% 88%, rgba(255,243,196,0.44) 0%, rgba(255,243,196,0) 46%),
                      repeating-linear-gradient(115deg, rgba(255,250,224,0.06) 0px, rgba(255,250,224,0.06) 2px, transparent 2px, transparent 7px)
                    `,
                  }}
                />

                {/* Subtle Inner Ornamental Gold Filigree Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] border border-[#734A0E]/25"
                />

                {/* Realistic Center Book Spine Crease on Desktop */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-12 bg-gradient-to-r from-transparent via-[#6E450B]/24 to-transparent"
                />

                {/* Top Full-Gold Header Strip */}
                <div className="relative z-10 px-6 sm:px-8 pt-6 pb-4 border-b border-[#6E470C]/30 flex flex-wrap items-center justify-between gap-4 bg-[#B88322]/22">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[#5C121D] text-[#F9E39D] border border-[#FCE7A4]/50 flex items-center justify-center shadow-md">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-mono font-bold tracking-[0.22em] uppercase text-[#4B2C05]">
                        Crumb Theory · Golden Folio Page
                      </p>
                      <p className="text-xs font-bold text-[#5C121D]">
                        {item.kicker}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleListen}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full bg-[#FCE9AF]/70 border border-[#6E470C]/45 text-[#2C1604] hover:bg-[#FFF0BE]/90 transition-colors cursor-pointer shadow-sm"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#5C121D]" />
                      <span>Listen</span>
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close golden detail page"
                      className="w-9 h-9 rounded-full bg-[#5C121D] text-[#FCE9AF] border border-[#FCE7A4]/40 hover:bg-[#440C15] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-md"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Two-Page Open Full-Gold Folio Body */}
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10">
                  {/* LEFT GOLDEN PAGE: Visual Plate + Key Specs */}
                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.08 }}
                    className="lg:col-span-5 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-4">
                      {(item.modelType || item.image) && (
                        <div className="relative rounded-2xl p-1.5 bg-gradient-to-br from-[#6E470C] via-[#A97822] to-[#4A2D05] shadow-[0_20px_40px_-14px_rgba(45,24,6,0.55)]">
                          {item.modelType ? (
                            <div className="rounded-xl overflow-hidden bg-gradient-to-b from-[#FAF3E3] to-[#EFE0BC] aspect-[4/3]">
                              <Pastry3DViewer
                                model={item.modelType}
                                textureUrl={item.image ?? ''}
                                label={item.title}
                                heightClass="h-full"
                              />
                            </div>
                          ) : (
                            <div className="rounded-xl overflow-hidden bg-[#241315] aspect-[4/3]">
                              <img
                                src={item.image}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Embossed Gold Specs Plate */}
                      <div className="rounded-2xl bg-[#FBE5A0]/52 border border-[#6E470C]/35 p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,248,214,0.65)]">
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#6E470C]/25">
                          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#4B2C05] font-bold">
                            Edition / Spec
                          </span>
                          <span className="font-mono text-sm font-extrabold text-[#5C121D] tabular-nums">
                            {item.priceOrMetric}
                          </span>
                        </div>

                        <dl className="grid grid-cols-2 gap-3">
                          {item.specs.map((spec) => (
                            <div key={spec.label} className="space-y-0.5">
                              <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4E2F06]">
                                {spec.label}
                              </dt>
                              <dd className="text-xs font-bold text-[#1B0A0C]">
                                {spec.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>

                    <div className="hidden lg:flex items-center gap-2 text-[11px] font-serif italic font-semibold text-[#472A05]">
                      <Sparkles className="w-3.5 h-3.5 text-[#5C121D]" />
                      <span>Crumb Theory · Where Baking Meets Knowledge</span>
                    </div>
                  </motion.div>

                  {/* RIGHT GOLDEN PAGE: Editorial Details, Highlights & Direct Enquiry CTA */}
                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.14 }}
                    className="lg:col-span-7 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <div>
                        <h2
                          id="golden-page-title"
                          className="font-serif text-2xl sm:text-3xl font-bold text-[#1B0A0C] leading-tight"
                        >
                          {item.title}
                        </h2>
                        <p className="mt-1.5 font-serif italic font-semibold text-sm sm:text-base text-[#5C121D]">
                          {item.subtitle}
                        </p>
                      </div>

                      <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-[#210D0F]">
                        {item.description}
                      </p>

                      {item.highlights.length > 0 && (
                        <div className="rounded-2xl bg-[#FBE5A0]/52 border border-[#6E470C]/35 p-4 sm:p-5 space-y-2.5 shadow-[inset_0_1px_0_rgba(255,248,214,0.65)]">
                          <h3 className="text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-[#4B2C05]">
                            Inside This Golden Page
                          </h3>
                          <ul className="space-y-2">
                            {item.highlights.map((hl) => (
                              <li
                                key={hl}
                                className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#1B0A0C]"
                              >
                                <span className="mt-0.5 w-4 h-4 rounded-full bg-[#5C121D] text-[#FCE8A8] flex items-center justify-center shrink-0">
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.scienceNote && (
                        <div className="rounded-2xl bg-[#5C121D]/14 border border-[#5C121D]/35 p-4 space-y-1.5 shadow-[inset_0_1px_0_rgba(255,244,205,0.35)]">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#5C121D]">
                            <FlaskConical className="w-3.5 h-3.5 text-[#5C121D]" />
                            <span>Crumb Science Insight</span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed font-medium text-[#1B0A0C]">
                            {item.scienceNote}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="pt-4 border-t border-[#6E470C]/30 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onEnquireItem(item.enquiryTopic, item.title)}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-[#FCE9AF] bg-[#5C121D] hover:bg-[#440C15] border border-[#FCE7A4]/35 rounded-full shadow-[0_14px_28px_-12px_rgba(45,10,16,0.68)] transition-all hover:-translate-y-0.5 cursor-pointer"
                      >
                        <MessageSquarePlus className="w-4 h-4 text-[#F3D176]" />
                        <span>Send Enquiry About This →</span>
                      </button>

                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 text-xs font-bold text-[#2C1604] bg-[#FCE9AF]/70 border border-[#6E470C]/45 hover:bg-[#FFF0BE]/90 rounded-full transition-colors cursor-pointer"
                      >
                        Close Folio
                      </button>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
