import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Instagram,
  MessageCircle,
  Radio,
  Users,
} from 'lucide-react';
import {
  COMMUNITY_LINKS,
  CommunityLink,
  OFFICIAL_LINKS,
} from '../data/crumbTheoryData';
import { Tilt3DCard } from './Tilt3DCard';

type HubFilter = 'all' | 'whatsapp-group' | 'broadcast' | 'portal';

function LinkIcon({ id }: { id: CommunityLink['id'] }) {
  switch (id) {
    case 'free-baking-class':
      return <MessageCircle className="w-5 h-5" />;
    case 'crumb-cooking-group':
      return <Users className="w-5 h-5" />;
    case 'crumb-broadcast-channel':
      return <Radio className="w-5 h-5" />;
    case 'crumb-instagram':
      return <Instagram className="w-5 h-5" />;
    default:
      return <Globe className="w-5 h-5" />;
  }
}

export function CommunityDashboard() {
  const [filter, setFilter] = useState<HubFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleLinks =
    filter === 'all'
      ? COMMUNITY_LINKS
      : COMMUNITY_LINKS.filter((item) => item.category === filter);

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="community" className="relative py-20 sm:py-24 lg:py-28 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 perspective-1200">
        {/* Featured Deep-Burgundy Glassmorphic Community Banner */}
        <motion.div
          initial={{ opacity: 0, rotateX: 12, y: 24, scale: 0.96 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2.25rem] glass-burgundy px-6 py-10 sm:px-12 sm:py-14 text-[#FAF6F0]"
        >
          {/* Subtle Gold & Cream Radial Ambient Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full blur-3xl opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(197,155,67,0.75) 0%, rgba(110,30,42,0) 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E4C276]">
                Official Baker Circle · Direct Access
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-balance">
                Join Our Baking Community
              </h2>
              <p className="text-sm sm:text-base text-[#FAF6F0]/85 leading-relaxed max-w-2xl">
                Connect directly with our WhatsApp baking classes, cooking groups, broadcast
                channel, and{' '}
                <span className="font-medium text-[#FAF6F0]">@crumb_theory.in</span> on
                Instagram—all organized below in one fast-access hub.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <a
                href={OFFICIAL_LINKS.crumbChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#6E1E2A] bg-[#FAF6F0] hover:bg-[#F3ECE1] rounded-full shadow-lg transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                <Radio className="w-4 h-4" />
                <span>WhatsApp Channel</span>
              </a>
              <a
                href={OFFICIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] border border-[#FAF6F0]/40 bg-white/10 backdrop-blur-md hover:bg-white/18 rounded-full transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                <Instagram className="w-4 h-4" />
                <span>@crumb_theory.in</span>
              </a>
            </div>
          </div>
        </motion.div>

        {/* Organized Access Dashboard Header + Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="rounded-3xl bg-[#FAF6F0]/92 px-6 py-4">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
              Organized Resource Directory
            </p>
            <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#1D0D0F]">
              Crumb Theory Access Dashboard
            </h3>
            <p className="mt-1.5 text-sm text-[#3A2226]">
              One-click entry to every official WhatsApp group, broadcast channel, Instagram
              library, and web portal.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter community links"
            className="inline-flex flex-wrap items-center p-1 rounded-full bg-[#F3ECE1] border border-[#6E1E2A]/12 self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: 'All Links (5)' },
                { id: 'whatsapp-group', label: 'WhatsApp Groups' },
                { id: 'broadcast', label: 'Channels & IG' },
                { id: 'portal', label: 'Web Portal' },
              ] as { id: HubFilter; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-full transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A] ${
                    active
                      ? 'bg-[#6E1E2A] text-[#FAF6F0] shadow-sm'
                      : 'text-[#5B4245] hover:text-[#241315]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Glassmorphic Organized Link Cards Grid with Alternating Diagonal Pop Motion */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
          {visibleLinks.map((item, index) => {
            const isCopied = copiedId === item.id;
            const diagonalX = index % 2 === 0 ? -22 : 22;
            return (
              <motion.div
                key={item.id}
                initial={{
                  opacity: 0,
                  rotateY: index % 2 === 0 ? -12 : 12,
                  rotateX: 10,
                  x: diagonalX,
                  y: 24,
                  scale: 0.94,
                }}
                whileInView={{
                  opacity: 1,
                  rotateY: 0,
                  rotateX: 0,
                  x: 0,
                  y: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.62,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full"
              >
                <Tilt3DCard
                  maxTilt={5}
                  className="group h-full rounded-[1.75rem] glass-panel p-6 flex flex-col justify-between"
                >
                  <div>
                    {/* Top Icon + Clean Unboxed Category Metadata */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-[#6E1E2A]/10 text-[#6E1E2A] flex items-center justify-center shrink-0 group-hover:bg-[#6E1E2A] group-hover:text-[#FAF6F0] transition-colors duration-300">
                        <LinkIcon id={item.id} />
                      </div>
                      <span className="text-[11px] font-mono font-medium text-[#5B4245] tabular-nums">
                        {item.memberSignal}
                      </span>
                    </div>

                    <div className="mt-5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6E1E2A]">
                      {item.categoryLabel}
                    </div>

                    <h4 className="mt-1.5 font-serif text-xl font-semibold text-[#241315] leading-snug">
                      {item.title}
                    </h4>

                    <p className="mt-1 text-xs font-medium text-[#7B5A5E]">
                      {item.subtitle}
                    </p>

                    <p className="mt-3 text-sm text-[#5B4245] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#6E1E2A]/10 space-y-3">
                    <div className="font-mono text-[11px] text-[#5B4245]/85 truncate">
                      {item.displayUrl}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] rounded-full transition-colors whitespace-nowrap"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyLink(item.id, item.url)}
                        aria-label={`Copy link for ${item.title}`}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#6E1E2A] bg-[#F3ECE1] hover:bg-[#EAE0D1] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1E2A]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
