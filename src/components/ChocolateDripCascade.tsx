import { useEffect, useRef } from 'react';

interface DripRibbon {
  xNorm: number; // 0..1 across viewport width
  width: number;
  baseLen: number;
  scrollReach: number; // how far down viewport this strand stretches on scroll
  phase: number;
  speed: number;
  tone: 'chocolate' | 'cream' | 'caramel';
  swayAmp: number;
}

interface FallingDrop {
  xNorm: number;
  y: number;
  vy: number;
  r: number;
  tone: 'chocolate' | 'cream';
  alpha: number;
  ribbonIdx: number;
}

const RIBBONS: DripRibbon[] = [
  // Rich framing outer-left chocolate & velvet cream streams (never behind reading text)
  { xNorm: 0.018, width: 44, baseLen: 155, scrollReach: 0.94, phase: 0.1, speed: 0.55, tone: 'chocolate', swayAmp: 5 },
  { xNorm: 0.052, width: 28, baseLen: 210, scrollReach: 1.05, phase: 1.4, speed: 0.72, tone: 'cream', swayAmp: 6 },
  { xNorm: 0.088, width: 32, baseLen: 125, scrollReach: 0.84, phase: 2.3, speed: 0.48, tone: 'chocolate', swayAmp: 4 },
  { xNorm: 0.118, width: 20, baseLen: 90, scrollReach: 0.65, phase: 3.1, speed: 0.65, tone: 'caramel', swayAmp: 5 },

  // Rich framing outer-right chocolate & velvet cream streams (never behind reading text)
  { xNorm: 0.882, width: 20, baseLen: 95, scrollReach: 0.68, phase: 2.8, speed: 0.62, tone: 'caramel', swayAmp: 5 },
  { xNorm: 0.912, width: 34, baseLen: 145, scrollReach: 0.88, phase: 0.9, speed: 0.54, tone: 'chocolate', swayAmp: 4 },
  { xNorm: 0.948, width: 30, baseLen: 220, scrollReach: 1.06, phase: 4.1, speed: 0.74, tone: 'cream', swayAmp: 6 },
  { xNorm: 0.982, width: 46, baseLen: 165, scrollReach: 0.95, phase: 1.7, speed: 0.58, tone: 'chocolate', swayAmp: 5 },
];

/**
 * Full-Page Background Flowing Chocolate & Velvet Cream Cascade
 * Framed cleanly along the outer left & right margins (z-0, pointer-events-none)
 * with a crisp warm-cream center veil so glossy chocolate visibly drips down
 * the page without ever lowering the legibility of a single word.
 */
export function BackgroundChocolateFlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let smoothScrollProgress = 0;
    const drops: FallingDrop[] = [];

    // Seed gentle outer-edge background droplets
    for (let i = 0; i < 10; i++) {
      const rIdx = i % RIBBONS.length;
      const rib = RIBBONS[rIdx];
      drops.push({
        xNorm: rib.xNorm,
        y: Math.random() * height,
        vy: 0.55 + Math.random() * 0.85,
        r: 4 + Math.random() * 5,
        tone: rib.tone === 'cream' ? 'cream' : 'chocolate',
        alpha: 0.35 + Math.random() * 0.25,
        ribbonIdx: rIdx,
      });
    }

    let rafId = 0;
    const startTime = performance.now();

    const drawRibbon = (
      rib: DripRibbon,
      t: number,
      scrollP: number
    ): { tipX: number; tipY: number; opacity: number } => {
      const x = rib.xNorm * width;
      // On narrow mobile screens, soften edge drips further so text stays 100% crisp
      const narrowFactor = width < 900 ? 0.38 : 1;
      const baseOpacity =
        (rib.tone === 'cream' ? 0.48 : 0.34) * narrowFactor;

      // Continuous alive downward pulse + scroll-linked full-page elongation
      const wavePulse = Math.sin(t * rib.speed + rib.phase) * 28;
      const slowCreep = ((t * 14 * rib.speed + rib.phase * 45) % 90) * 0.45;
      const targetLen =
        rib.baseLen +
        scrollP * height * rib.scrollReach * 0.92 +
        wavePulse +
        slowCreep;
      const len = Math.max(60, Math.min(height + 40, targetLen));

      const w = rib.width * (width < 768 ? 0.62 : 1);
      const halfW = w * 0.5;
      const neckW = halfW * 0.46;
      const bulbR = halfW * 0.64;
      const sway = Math.sin(t * 0.7 + rib.phase) * rib.swayAmp;
      const tipX = x + sway;
      const tipY = len;

      ctx.save();
      ctx.globalAlpha = baseOpacity;

      // Build silky glossy vertical gradient per tone
      const grad = ctx.createLinearGradient(x - halfW, 0, x + halfW, tipY);
      if (rib.tone === 'chocolate') {
        grad.addColorStop(0, '#2A0D08');
        grad.addColorStop(0.35, '#4A1D13');
        grad.addColorStop(0.75, '#33110B');
        grad.addColorStop(1, '#1E0805');
      } else if (rib.tone === 'caramel') {
        grad.addColorStop(0, '#7B3E1D');
        grad.addColorStop(0.45, '#B26A34');
        grad.addColorStop(0.85, '#8A4822');
        grad.addColorStop(1, '#5C2B12');
      } else {
        // Warm silky vanilla-mascarpone cream swirl
        grad.addColorStop(0, '#E8D8BE');
        grad.addColorStop(0.45, '#F5EBDC');
        grad.addColorStop(0.85, '#DFC8A4');
        grad.addColorStop(1, '#C9A878');
      }

      // Organic viscous drip silhouette (wide root -> slender liquid waist -> round heavy drop tip)
      ctx.beginPath();
      ctx.moveTo(x - halfW * 1.45, -10);
      ctx.bezierCurveTo(
        x - halfW * 1.1,
        len * 0.16,
        tipX - neckW,
        len * 0.58,
        tipX - bulbR,
        tipY - bulbR * 0.9
      );
      ctx.arc(tipX, tipY - bulbR * 0.6, bulbR, Math.PI * 0.95, Math.PI * 0.05, true);
      ctx.bezierCurveTo(
        tipX + neckW,
        len * 0.58,
        x + halfW * 1.1,
        len * 0.16,
        x + halfW * 1.45,
        -10
      );
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Wet liquid specular highlight running down the glossy strand
      const sheenY = ((t * 58 * rib.speed + rib.phase * 70) % Math.max(80, len - 24));
      const specGrad = ctx.createLinearGradient(0, sheenY - 26, 0, sheenY + 42);
      specGrad.addColorStop(0, 'rgba(255, 248, 236, 0)');
      specGrad.addColorStop(0.5, 'rgba(255, 248, 236, 0.72)');
      specGrad.addColorStop(1, 'rgba(255, 248, 236, 0)');

      ctx.strokeStyle = specGrad;
      ctx.lineWidth = Math.max(1.8, w * 0.1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - halfW * 0.25 + sway * 0.35, Math.max(8, sheenY - 22));
      ctx.lineTo(tipX - bulbR * 0.28, Math.min(tipY - bulbR * 0.5, sheenY + 34));
      ctx.stroke();

      // Specular catchlight bead on the bulbous hanging tip
      ctx.fillStyle = 'rgba(255, 250, 242, 0.75)';
      ctx.beginPath();
      ctx.ellipse(
        tipX - bulbR * 0.32,
        tipY - bulbR * 0.65,
        Math.max(1.6, bulbR * 0.22),
        Math.max(3, bulbR * 0.42),
        -0.18,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.restore();
      return { tipX, tipY, opacity: baseOpacity };
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;

      const docMax = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawScrollP = Math.max(0, Math.min(1, window.scrollY / docMax));
      smoothScrollProgress += (rawScrollP - smoothScrollProgress) * 0.09;

      ctx.clearRect(0, 0, width, height);

      // Very soft top meniscus shadow right beneath navbar
      const topBarH = 12 + smoothScrollProgress * 8;
      const topGrad = ctx.createLinearGradient(0, 0, 0, topBarH + 14);
      topGrad.addColorStop(0, 'rgba(54, 20, 14, 0.12)');
      topGrad.addColorStop(0.65, 'rgba(74, 29, 19, 0.04)');
      topGrad.addColorStop(1, 'rgba(74, 29, 19, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, topBarH + 14);

      // Draw all continuous outer-margin dripping chocolate & cream ribbons
      const tips: Array<{ tipX: number; tipY: number; opacity: number }> = [];
      for (let i = 0; i < RIBBONS.length; i++) {
        tips.push(drawRibbon(RIBBONS[i], t, smoothScrollProgress));
      }

      // Draw detached falling glossy chocolate & cream droplets along outer margins
      if (!prefersReduced) {
        const narrowFactor = width < 900 ? 0.35 : 0.8;
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          const anchor = tips[d.ribbonIdx];
          d.y += d.vy + smoothScrollProgress * 0.45;
          d.vy = Math.min(2.6, d.vy + 0.014);

          if (d.y > height + 30) {
            d.y = Math.max(40, anchor.tipY - 6);
            d.vy = 0.45 + Math.random() * 0.55;
            d.xNorm = RIBBONS[d.ribbonIdx].xNorm;
          }

          const dx = anchor.tipX;
          ctx.save();
          ctx.globalAlpha = d.alpha * narrowFactor;

          const dropGrad = ctx.createRadialGradient(
            dx - d.r * 0.3,
            d.y - d.r * 0.3,
            d.r * 0.15,
            dx,
            d.y,
            d.r * 1.4
          );
          if (d.tone === 'chocolate') {
            dropGrad.addColorStop(0, '#723324');
            dropGrad.addColorStop(0.55, '#34110B');
            dropGrad.addColorStop(1, '#1A0704');
          } else {
            dropGrad.addColorStop(0, '#FFFBF4');
            dropGrad.addColorStop(0.6, '#E8D5B8');
            dropGrad.addColorStop(1, '#C8A677');
          }

          ctx.beginPath();
          ctx.moveTo(dx, d.y - d.r * 1.55);
          ctx.bezierCurveTo(
            dx + d.r * 1.15,
            d.y - d.r * 0.2,
            dx + d.r,
            d.y + d.r,
            dx,
            d.y + d.r
          );
          ctx.bezierCurveTo(
            dx - d.r,
            d.y + d.r,
            dx - d.r * 1.15,
            d.y - d.r * 0.2,
            dx,
            d.y - d.r * 1.55
          );
          ctx.closePath();
          ctx.fillStyle = dropGrad;
          ctx.fill();

          ctx.fillStyle = 'rgba(255, 250, 242, 0.78)';
          ctx.beginPath();
          ctx.arc(dx - d.r * 0.26, d.y + d.r * 0.12, d.r * 0.22, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full z-0 select-none"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      {/* Center Warm-Cream Readability Veil — guarantees every word has effortless contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(250,246,240,0) 0%, rgba(250,246,240,0.86) 13%, rgba(250,246,240,0.92) 87%, rgba(250,246,240,0) 100%)',
        }}
      />
    </div>
  );
}
