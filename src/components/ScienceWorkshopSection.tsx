import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Send,
} from 'lucide-react';
import {
  OFFICIAL_LINKS,
  SCIENCE_PILLARS,
  WORKSHOP_TRACKS,
} from '../data/crumbTheoryData';
import type { GoldenDetailItem, SiteSettings } from '../types/storefront';

interface ScienceWorkshopSectionProps {
  siteSettings?: SiteSettings;
  onOpenGoldenDetail?: (item: GoldenDetailItem) => void;
}

export function ScienceWorkshopSection({
  siteSettings,
  onOpenGoldenDetail,
}: ScienceWorkshopSectionProps) {
  const [openPillarId, setOpenPillarId] = useState<string>(SCIENCE_PILLARS[0].id);
  const [selectedTrackId, setSelectedTrackId] = useState<'online' | 'offline'>('online');
  const [studentName, setStudentName] = useState('');
  const [city, setCity] = useState('');
  const [experience, setExperience] = useState('Home Baker');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const selectedTrack =
    WORKSHOP_TRACKS.find((t) => t.id === selectedTrackId) ?? WORKSHOP_TRACKS[0];
  const liveTrackStatus =
    selectedTrackId === 'online'
      ? siteSettings?.onlineBatchStatus || selectedTrack.status
      : siteSettings?.offlineBatchStatus || selectedTrack.status;

  const inquiryMessage = `Hi Crumb Theory! I'd love to join the waitlist for the ${selectedTrack.name}. Name: ${
    studentName.trim() || 'Interested Baker'
  } | City: ${city.trim() || 'India'} | Experience: ${experience}. Please share upcoming batch dates & details.`;

  const whatsappPrefilledUrl = `${OFFICIAL_LINKS.whatsappDirectUrl}?text=${encodeURIComponent(inquiryMessage)}`;

  const handleCopyInquiry = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2200);
    } catch {
      setCopiedMsg(false);
    }
  };

  return (
    <section
      id="science"
      className="relative py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-transparent via-[#F3ECE1]/65 to-transparent"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 perspective-1200">
        <motion.div
          initial={{ opacity: 0, rotateX: 14, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-12 sm:mb-14 rounded-3xl bg-[#FAF6F0]/92 px-6 py-5"
        >
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
            The Crumb Theory Method
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-[-0.015em] text-[#1D0D0F] leading-[1.12] text-balance">
            Baking Science &amp; Online / Offline Workshops
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#3A2226] leading-relaxed">
            Recipes show you what to mix. Baking science teaches you why it works—so every
            batch rises with salon-grade predictability.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch perspective-1200">
          {/* LEFT COLUMN: 4 Core Baking Science Pillars */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-3.5 perspective-1200">
            {SCIENCE_PILLARS.map((pillar, idx) => {
              const isOpen = openPillarId === pillar.id;
              return (
                <motion.div
                  key={pillar.id}
                  initial={{ opacity: 0, rotateY: -12, rotateX: 8, x: -24, scale: 0.96 }}
                  whileInView={{ opacity: 1, rotateY: 0, rotateX: 0, x: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`rounded-2xl transition-all duration-300 ${
                    isOpen
                      ? 'bg-[#FAF6F0]/98 border border-[#C59B43]/55 shadow-md'
                      : 'bg-[#FAF6F0]/92 border border-[#6E1E2A]/14 hover:border-[#6E1E2A]/28'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenPillarId(isOpen ? '' : pillar.id)}
                    className="w-full px-5 sm:px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] rounded-2xl"
                  >
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#B0822A] tabular-nums shrink-0">
                        {pillar.index}.
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1D0D0F]">
                          {pillar.title}
                        </h3>
                        <p className="mt-0.5 text-xs sm:text-sm text-[#3A2226] line-clamp-1">
                          {pillar.summary}
                        </p>
                      </div>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-[#6E1E2A] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-1 space-y-4 border-t border-[#6E1E2A]/10">
                          <div className="flex items-center justify-between text-xs pt-3">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#3A2226]">
                              <FlaskConical className="w-3.5 h-3.5 text-[#6E1E2A]" />
                              {pillar.metricLabel}
                            </span>
                            <span className="font-mono font-semibold text-[#6E1E2A] tabular-nums">
                              {pillar.metricValue}
                            </span>
                          </div>

                          <p className="text-sm leading-relaxed text-[#2F1A1D]">
                            {pillar.explanation}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#6E1E2A]/10">
                            <p className="text-xs leading-relaxed text-[#3A2226] flex-1">
                              <span className="font-semibold text-[#1D0D0F]">
                                Bench Takeaway:{' '}
                              </span>
                              {pillar.keyTakeaway}
                            </p>

                            {onOpenGoldenDetail && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenGoldenDetail({
                                    id: `science-${pillar.id}`,
                                    kicker: `Crumb Science Pillar ${pillar.index}`,
                                    title: pillar.title,
                                    subtitle: pillar.summary,
                                    priceOrMetric: pillar.metricValue,
                                    specs: [
                                      { label: 'Control Parameter', value: pillar.metricLabel },
                                      { label: 'Target Range', value: pillar.metricValue },
                                      { label: 'Application', value: '100% Eggless Bakes' },
                                      { label: 'Curriculum', value: 'Live & PDF Guides' },
                                    ],
                                    description: pillar.explanation,
                                    highlights: [
                                      pillar.keyTakeaway,
                                      'Eliminates dense bands, collapsed centers, and uneven rise',
                                      'Covered with live oven demos in Crumb Theory workshops',
                                    ],
                                    scienceNote: pillar.keyTakeaway,
                                    enquiryTopic: 'Eggless Recipe / Baking Science Query',
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#F6E2A1] via-[#DFB75B] to-[#C59B43] text-[#241315] text-[11px] font-semibold shadow-sm hover:brightness-105 cursor-pointer whitespace-nowrap"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Golden Page</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Workshop Waitlist Selector */}
          <motion.div
            initial={{ opacity: 0, rotateY: 12, rotateX: 8, scale: 0.94, y: 24 }}
            whileInView={{ opacity: 1, rotateY: 0, rotateX: 0, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="h-full rounded-[2rem] bg-[#FAF6F0]/96 border border-[#6E1E2A]/14 shadow-[0_24px_55px_-28px_rgba(36,19,21,0.25)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#6E1E2A]">
                    <GraduationCap className="w-4 h-4 text-[#C59B43]" />
                    <span>Workshop Waitlist</span>
                  </div>
                  <span className="text-xs font-semibold text-[#6E1E2A]">
                    {liveTrackStatus}
                  </span>
                </div>

                {/* Segmented Selector: Online Masterclass vs Offline Hands-On Batch */}
                <div
                  role="tablist"
                  aria-label="Choose workshop format"
                  className="grid grid-cols-2 p-1 rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/14"
                >
                  {WORKSHOP_TRACKS.map((track) => {
                    const active = track.id === selectedTrackId;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedTrackId(track.id)}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-full transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] ${
                          active
                            ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                            : 'text-[#5B4245] hover:text-[#241315]'
                        }`}
                      >
                        {track.name}
                      </button>
                    );
                  })}
                </div>

                {/* Track Details */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedTrack.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5B4245]">
                      <span className="font-medium text-[#241315]">
                        {selectedTrack.format}
                      </span>
                      <span aria-hidden="true" className="text-[#C59B43]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">{selectedTrack.duration}</span>
                    </div>

                    <p className="text-sm leading-relaxed text-[#3E272A]">
                      {selectedTrack.description}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {selectedTrack.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#3E272A]"
                        >
                          <Check className="w-4 h-4 text-[#6E1E2A] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Pre-filled WhatsApp Inquiry Builder */}
              <div className="pt-5 border-t border-[#6E1E2A]/12 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Your Name"
                    aria-label="Your Name"
                    className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/18 text-[#241315] placeholder:text-[#5B4245]/55 focus:outline-none focus:border-[#6E1E2A]"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    aria-label="Your City"
                    className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/18 text-[#241315] placeholder:text-[#5B4245]/55 focus:outline-none focus:border-[#6E1E2A]"
                  />
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    aria-label="Baking Experience Level"
                    className="px-3.5 py-2.5 text-xs sm:text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/18 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Home Baker">Home Baker</option>
                    <option value="Commercial Baker">Commercial Baker</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappPrefilledUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full shadow-[0_14px_28px_-14px_rgba(110,30,42,0.55)] transition-all hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Pre-filled WhatsApp Inquiry</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyInquiry}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold text-[#6E1E2A] bg-[#F3ECE1] hover:bg-[#EAE0D1] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedMsg ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Message Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Note</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5B4245]">
                  <span>Prefer joining our live baking classroom directly?</span>
                  <a
                    href={OFFICIAL_LINKS.freeBakingClassGroup}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#6E1E2A] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Free Class Group</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
