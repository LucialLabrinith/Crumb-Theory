import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../data/crumbTheoryData';

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section
      id="faq"
      className="relative py-16 sm:py-20 bg-[#F3ECE1]/50 border-t border-[#6E1E2A]/10"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 perspective-1200">
        <motion.div
          initial={{ opacity: 0, rotateX: 16, y: 24, scale: 0.96 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2.5 rounded-3xl bg-[#FAF6F0]/92 px-6 py-5"
        >
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
            <HelpCircle className="w-3.5 h-3.5 text-[#C59B43]" />
            <span>Frequently Asked Questions</span>
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1D0D0F]">
            Everything About Our Digital eBooks &amp; Classes
          </h2>
        </motion.div>

        <div className="space-y-3 perspective-1200">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <motion.div
                key={item.question}
                initial={{ opacity: 0, rotateX: 16, y: 22, scale: 0.96 }}
                whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: 'top center' }}
                className="rounded-2xl glass-panel border border-[#6E1E2A]/12 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif text-base sm:text-lg font-semibold text-[#241315]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E1E2A] shrink-0 transition-transform duration-300 ${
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
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-6 pb-5 text-sm text-[#5B4245] leading-relaxed border-t border-[#6E1E2A]/8 pt-3">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
