import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'motion/react';
import { RotateCcw, Sparkles, Split, Volume2 } from 'lucide-react';
import { BREAD_IMAGES } from '../data/crumbTheoryData';
import { CRISP_SECTION_SCRIPTS, voiceNarrator } from '../utils/voiceNarrator';

interface CrumbParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  alpha: number;
  shape: 'flake' | 'grain';
}

interface CrunchRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function BreakAndCrumbReveal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<CrumbParticle[]>([]);
  const ripplesRef = useRef<CrunchRipple[]>([]);
  const lastBurstPctRef = useRef<number>(0);

  const [sliderValue, setSliderValue] = useState<number>(18);
  const [userControlled, setUserControlled] = useState<boolean>(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'center 42%'],
  });

  const spawnCrumbBurst = useCallback((intensity = 1) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.48;

    const colors = [
      '#D69A42',
      '#EBC676',
      '#B56E2A',
      '#F5DDA3',
      '#8C4A1E',
      '#C59B43',
    ];
    const count = Math.round(34 * intensity);

    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.9;
      const speed = (2.1 + Math.random() * 5.2) * intensity;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 26,
        y: cy + (Math.random() - 0.5) * 76,
        vx: Math.sin(spread) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: -2.2 - Math.random() * 4.4,
        size: 2.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.96,
        shape: Math.random() > 0.4 ? 'flake' : 'grain',
      });
    }

    for (let r = 0; r < 2; r++) {
      ripplesRef.current.push({
        x: cx,
        y: cy,
        radius: 16 + r * 20,
        maxRadius: 140 + r * 54,
        alpha: 0.45 - r * 0.14,
      });
    }
  }, []);

  // Scroll-coupled loaf break progress when user hasn't manually grabbed the slider
  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      if (userControlled) return;
      const pct = Math.round(Math.max(0, Math.min(1, v)) * 100);
      setSliderValue(pct);
      if (pct > 34 && Math.abs(pct - lastBurstPctRef.current) >= 24) {
        lastBurstPctRef.current = pct;
        spawnCrumbBurst(0.85);
      }
    });
  }, [scrollYProgress, userControlled, spawnCrumbBurst]);

  // 60fps gravity physics loop for real falling golden crumbs + subtle crunch ripples
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Subtle warm golden crunch ripple rings
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 3.6;
        rp.alpha -= 0.015;
        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(197, 155, 67, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      // Gravity golden bread crumbs
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vy += 0.24;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha -= 0.011;

        if (p.alpha <= 0 || p.y > rect.height + 24) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'flake') {
          ctx.beginPath();
          ctx.moveTo(-p.size, -p.size * 0.45);
          ctx.lineTo(p.size * 0.85, -p.size * 0.75);
          ctx.lineTo(p.size, p.size * 0.65);
          ctx.lineTo(-p.size * 0.65, p.size * 0.8);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSliderChange = (val: number) => {
    setUserControlled(true);
    setSliderValue(val);
    if (val > 25 && val % 16 < 3) {
      spawnCrumbBurst(0.75);
    }
  };

  const handleBreakNow = () => {
    setUserControlled(true);
    setSliderValue(100);
    spawnCrumbBurst(1.3);
  };

  const handleReset = () => {
    setUserControlled(true);
    setSliderValue(0);
  };

  const breakPct = sliderValue;
  const breakNorm = breakPct / 100;
  const splitPx = breakNorm * 112;
  const tiltDeg = breakNorm * 11;
  const crumbScale = 0.86 + breakNorm * 0.16;
  const crumbOpacity = Math.min(1, 0.15 + breakNorm * 1.15);

  return (
    <section
      id="break-crumb"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-transparent via-[#F6EFE4]/55 to-transparent overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3D Perspective Unfold Header with Crisp Cream Readability Backing */}
        <motion.div
          initial={{ opacity: 0, rotateX: 14, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-3 perspective-1200 rounded-3xl bg-[#FAF6F0]/92 px-6 py-5"
        >
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#6E1E2A]">
            <Split className="w-3.5 h-3.5 text-[#C59B43]" />
            <span>Interactive Crumb Forensics · Real Studio Photography</span>
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1D0D0F] leading-[1.1] text-balance">
            Inside Every Crumb — Break &amp; Explore
          </h2>
          <p className="text-sm sm:text-base text-[#3A2226] leading-relaxed">
            Pull the slider below—or scroll smoothly—to tear apart a real crusty artisan
            sourdough loaf and reveal the moist, airy honeycomb interior hidden inside.
          </p>
        </motion.div>

        {/* INTERACTIVE REAL-PHOTO SPLIT LOAF STAGE */}
        <motion.div
          initial={{ opacity: 0, rotateX: 10, y: 30, scale: 0.97 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-10 sm:mt-12 rounded-[2.25rem] bg-[#FAF6F0] border border-[#6E1E2A]/12 shadow-[0_24px_60px_-28px_rgba(36,19,21,0.18)] p-6 sm:p-10 lg:p-12 overflow-hidden perspective-1400"
        >
          {/* Physics Canvas Overlay for Falling Golden Bread Crumbs & Ripples */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-30"
          />

          {/* Real-Photo Cross-Section Loaf Stage */}
          <div className="relative h-[280px] sm:h-[360px] flex items-center justify-center preserve-3d select-none">
            {/* UNDERNEATH: REAL MACRO HONEYCOMB CRUMB PHOTOGRAPH */}
            <div
              style={{
                opacity: crumbOpacity,
                transform: `scale(${crumbScale})`,
              }}
              className="relative z-10 w-[300px] sm:w-[440px] h-[230px] sm:h-[325px] flex items-center justify-center transition-all duration-150"
            >
              <img
                src={BREAD_IMAGES.crumb}
                alt="Real artisan bread open honeycomb crumb cross-section"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-contain mix-blend-multiply drop-shadow-[0_18px_32px_rgba(65,34,14,0.2)]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 84% 84% at 50% 50%, #000 72%, transparent 100%)',
                }}
              />

              {breakPct > 48 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#6E1E2A] text-[#FAF6F0] text-[10px] font-mono font-semibold tracking-wider uppercase whitespace-nowrap shadow-md"
                >
                  Real Open Honeycomb · 68% Hydration
                </motion.div>
              )}
            </div>

            {/* LEFT HALF OF REAL WHOLE ARTISAN LOAF PHOTO (Tears Left & Tilts Outward) */}
            <div
              style={{
                transform: `translateX(${-splitPx}px) rotateZ(${-tiltDeg}deg) rotateY(${
                  breakNorm * 18
                }deg)`,
                opacity: Math.max(0.28, 1 - breakNorm * 0.45),
              }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-transform duration-150 ease-out"
            >
              <div className="relative w-[310px] sm:w-[460px] h-[240px] sm:h-[335px]">
                <img
                  src={BREAD_IMAGES.whole}
                  alt="Left crust half of real artisan sourdough loaf"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain mix-blend-multiply drop-shadow-[-10px_18px_24px_rgba(36,19,21,0.22)]"
                  style={{
                    clipPath:
                      'polygon(0% 0%, 51% 0%, 48.5% 18%, 52% 36%, 48% 54%, 51.5% 74%, 49% 100%, 0% 100%)',
                  }}
                />
              </div>
            </div>

            {/* RIGHT HALF OF REAL WHOLE ARTISAN LOAF PHOTO (Tears Right & Tilts Outward) */}
            <div
              style={{
                transform: `translateX(${splitPx}px) rotateZ(${tiltDeg}deg) rotateY(${
                  -breakNorm * 18
                }deg)`,
                opacity: Math.max(0.28, 1 - breakNorm * 0.45),
              }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-transform duration-150 ease-out"
            >
              <div className="relative w-[310px] sm:w-[460px] h-[240px] sm:h-[335px]">
                <img
                  src={BREAD_IMAGES.whole}
                  alt="Right crust half of real artisan sourdough loaf"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain mix-blend-multiply drop-shadow-[10px_18px_24px_rgba(36,19,21,0.22)]"
                  style={{
                    clipPath:
                      'polygon(51% 0%, 100% 0%, 100% 100%, 49% 100%, 51.5% 74%, 48% 54%, 52% 36%, 48.5% 18%)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Interactive "Pull to Break & Reveal Inside" Slider + Action Controls */}
          <div className="relative z-40 mt-6 max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6E1E2A]">
              <label htmlFor="crumb-break-slider" className="tracking-wide uppercase">
                Pull to Break &amp; Reveal Inside
              </label>
              <span className="font-mono tabular-nums text-[#241315]">
                {breakPct}% Open
              </span>
            </div>

            <input
              id="crumb-break-slider"
              type="range"
              min={0}
              max={100}
              value={breakPct}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              aria-label="Pull to break loaf and reveal honeycomb interior crumb"
              className="crumb-slider w-full"
            />

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleBreakNow}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#6E1E2A] text-[#FAF6F0] hover:bg-[#541520] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E4C276]" />
                <span>Crack Open &amp; Burst Crumbs</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-full bg-[#F3ECE1] text-[#6E1E2A] hover:bg-[#EAE0D0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Loaf</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  voiceNarrator.speak(
                    CRISP_SECTION_SCRIPTS['break-crumb'],
                    undefined,
                    'Inside Every Crumb'
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-full bg-[#FAF6F0] border border-[#C59B43]/55 text-[#6E1E2A] hover:bg-[#F3ECE1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#C59B43]" />
                <span>Hear Crumb Science</span>
              </button>
            </div>
          </div>

          {/* 3 Editorial Crumb Science Notes Beneath the Real Bread */}
          <div className="mt-10 pt-8 border-t border-[#6E1E2A]/12 grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1200">
            {[
              {
                index: '01',
                title: 'Caramelized Maillard Crust',
                metric: '220°C Steam Bake',
                body: 'Initial trapped steam delays skin formation for 12 minutes so the loaf springs upward before caramelizing amber-gold.',
              },
              {
                index: '02',
                title: 'Feathery Honeycomb Alveoli',
                metric: '68%–74% Hydration',
                body: 'Gentle coil folds align gluten ribbons without crushing fermentation gas pockets, creating lacy, tearable bread crumb.',
              },
              {
                index: '03',
                title: '72-Hour Moisture Lock',
                metric: '40°C Wrap Point',
                body: 'Allowing starch retrogradation to stabilize before slicing keeps every crumb supple, aromatic, and never gummy.',
              },
            ].map((card, i) => (
              <motion.div
                key={card.index}
                initial={{ opacity: 0, rotateX: 12, y: 18 }}
                whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: i * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#C59B43]">
                    {card.index}.
                  </span>
                  <span className="font-mono text-[11px] text-[#6E1E2A] tabular-nums">
                    {card.metric}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#241315]">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5B4245] leading-relaxed">
                  {card.body}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
