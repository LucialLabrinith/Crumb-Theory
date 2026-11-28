import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import { OFFICIAL_LINKS } from '../data/crumbTheoryData';
import type { SiteSettings } from '../types/storefront';

interface EnquirySectionProps {
  siteSettings: SiteSettings;
  prefill?: { topic: string; itemRef: string } | null;
  onClearPrefill?: () => void;
}

const ENQUIRY_TOPICS = [
  'Digital eBook Purchase',
  'Online Live Workshop',
  'Offline Studio Batch',
  'Custom Cake / Bakery Consultation',
  'Eggless Recipe / Baking Science Query',
  'General Enquiry',
] as const;

export function EnquirySection({
  siteSettings,
  prefill,
  onClearPrefill,
}: EnquirySectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState<string>(ENQUIRY_TOPICS[0]);
  const [itemRef, setItemRef] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    name: string;
    topic: string;
  } | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.topic) setTopic(prefill.topic);
    if (prefill.itemRef) {
      setItemRef(prefill.itemRef);
      setMessage((prev) =>
        prev.trim()
          ? prev
          : `Hi Crumb Theory! I would like full details regarding "${prefill.itemRef}".`
      );
    }
    setSubmittedReceipt(null);
    onClearPrefill?.();
  }, [prefill, onClearPrefill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Please add a short message so we know how to help.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic,
          itemRef: itemRef.trim(),
          preferredDate: preferredDate.trim(),
          message: message.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not send enquiry right now. Please try again.');
        return;
      }

      setSubmittedReceipt({
        id: data.id || 'CT-ENQ',
        name: name.trim(),
        topic,
      });
      setName('');
      setEmail('');
      setPhone('');
      setItemRef('');
      setPreferredDate('');
      setMessage('');
    } catch {
      setErrorMsg('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="enquiry"
      className="relative py-20 sm:py-24 lg:py-28 bg-transparent scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.25rem] bg-[#FAF6F0]/95 backdrop-blur-md border border-[#6E1E2A]/16 shadow-[0_28px_70px_-30px_rgba(36,19,21,0.28)] p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* LEFT: Direct Founder Enquiry Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C59B43]" />
                  <span>Direct Founder Desk</span>
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#241315] leading-[1.12] text-balance">
                  Send an Enquiry Directly to Crumb Theory
                </h2>
                <p className="text-sm sm:text-base text-[#3E272A] leading-relaxed">
                  {siteSettings.contactNote}
                </p>
              </div>

              {/* Live Owner-Managed Workshop & Batch Status Card */}
              <div className="rounded-2xl bg-[#F3ECE1] border border-[#C59B43]/40 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E1E2A]">
                  <Calendar className="w-4 h-4 text-[#C59B43]" />
                  <span>Current Studio Schedule</span>
                </div>
                <div className="space-y-2 text-xs sm:text-sm text-[#241315]">
                  <div>
                    <span className="font-semibold text-[#6E1E2A]">Next Cohort: </span>
                    <span>{siteSettings.nextWorkshopDate}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#6E1E2A]">Online: </span>
                    <span>{siteSettings.onlineBatchStatus}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#6E1E2A]">Offline: </span>
                    <span>{siteSettings.offlineBatchStatus}</span>
                  </div>
                </div>
              </div>

              {/* Quick Direct Channels */}
              <div className="space-y-2.5 pt-2 border-t border-[#6E1E2A]/12 text-sm text-[#3E272A]">
                <a
                  href={OFFICIAL_LINKS.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 font-medium text-[#241315] hover:text-[#6E1E2A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#6E1E2A] shrink-0" />
                  <span>WhatsApp Desk: {OFFICIAL_LINKS.whatsappDirectNumber}</span>
                </a>
                <a
                  href={`mailto:${OFFICIAL_LINKS.email}`}
                  className="flex items-center gap-2.5 font-medium text-[#241315] hover:text-[#6E1E2A] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#6E1E2A] shrink-0" />
                  <span>{OFFICIAL_LINKS.email}</span>
                </a>
              </div>
            </motion.div>

            {/* RIGHT: Persistent Backend Enquiry Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              {submittedReceipt ? (
                <div className="rounded-3xl bg-[#FFFDF8] border border-[#C59B43]/55 p-7 sm:p-9 space-y-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#6E1E2A] text-[#FAF6F0] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-[#E7C670]" />
                    </div>
                    <div>
                      <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8A611C]">
                        Enquiry Delivered · Ref {submittedReceipt.id}
                      </p>
                      <h3 className="font-serif text-2xl font-semibold text-[#241315]">
                        Thank you, {submittedReceipt.name}!
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#3E272A] leading-relaxed">
                    Your enquiry for{' '}
                    <strong className="text-[#6E1E2A]">{submittedReceipt.topic}</strong>{' '}
                    has been sent directly to the Crumb Theory Owner Portal inbox. We will
                    get back to you shortly via WhatsApp or Email.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmittedReceipt(null)}
                      className="px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] transition-colors cursor-pointer"
                    >
                      Send Another Enquiry
                    </button>
                    <a
                      href={`${OFFICIAL_LINKS.whatsappDirectUrl}?text=${encodeURIComponent(
                        `Hi Crumb Theory! I just submitted enquiry ${submittedReceipt.id} (${submittedReceipt.topic}) on the website.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Ping on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-3xl bg-[#FFFDF8] border border-[#6E1E2A]/14 p-6 sm:p-8 space-y-4 shadow-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-name"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="enq-name"
                        type="text"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ananya Sharma"
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-email"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="enq-email"
                        type="email"
                        required
                        maxLength={140}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-phone"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        WhatsApp / Phone Number
                      </label>
                      <input
                        id="enq-phone"
                        type="tel"
                        maxLength={32}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-topic"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        Enquiry Topic *
                      </label>
                      <select
                        id="enq-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] focus:outline-none focus:border-[#6E1E2A]"
                      >
                        {ENQUIRY_TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-item"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        Specific Book / Cake / Workshop (Optional)
                      </label>
                      <input
                        id="enq-item"
                        type="text"
                        maxLength={160}
                        value={itemRef}
                        onChange={(e) => setItemRef(e.target.value)}
                        placeholder="e.g. Dry Cake Collection, Basque Workshop"
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-date"
                        className="block text-xs font-semibold text-[#241315]"
                      >
                        Preferred Date / Batch (Optional)
                      </label>
                      <input
                        id="enq-date"
                        type="text"
                        maxLength={80}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        placeholder="e.g. Next Weekend / December Batch"
                        className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="enq-message"
                      className="block text-xs font-semibold text-[#241315]"
                    >
                      Your Message *
                    </label>
                    <textarea
                      id="enq-message"
                      required
                      rows={4}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what you'd love to learn, bake, or order..."
                      className="w-full px-4 py-3 text-sm rounded-xl bg-[#FAF6F0] border border-[#6E1E2A]/20 text-[#241315] placeholder:text-[#5B4245]/60 focus:outline-none focus:border-[#6E1E2A] resize-y"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#6E1E2A]/10 border border-[#6E1E2A]/30 px-4 py-2.5 text-xs font-medium text-[#6E1E2A]"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#5B4245]">
                      Sent directly to the owner&apos;s private Crumb Theory inbox.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#6E1E2A] hover:bg-[#541520] disabled:opacity-60 rounded-full shadow-[0_14px_28px_-12px_rgba(110,30,42,0.55)] transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
