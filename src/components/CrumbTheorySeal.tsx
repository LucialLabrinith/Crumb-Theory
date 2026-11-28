import { useState } from 'react';

interface CrumbTheorySealProps {
  size?: number;
  className?: string;
  preferSvg?: boolean;
}

/**
 * Exact custom SVG circular stamp emblem matching the Crumb Theory seal:
 * double thin burgundy rings (#6E1E2A) on cream (#FAF6F0), curved top text
 * "CRUMB THEORY", curved bottom text "BAKING EDUCATION", two burgundy dots,
 * interlocking serif "CT" initials, and a delicate botanical leaf sprig
 * nestled inside the lower curve of the "C".
 */
export function CrumbTheorySealSvg({
  size = 52,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const uid = `ct-seal-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Crumb Theory Baking Education Seal"
    >
      <defs>
        <path id={`${uid}-top`} d="M 32,100 A 68,68 0 0,1 168,100" />
        <path id={`${uid}-bottom`} d="M 168,100 A 68,68 0 0,1 32,100" />
      </defs>

      {/* Cream Stamp Disc */}
      <circle cx="100" cy="100" r="98" fill="#FAF6F0" />

      {/* Double Thin Burgundy Rings */}
      <circle cx="100" cy="100" r="92" stroke="#6E1E2A" strokeWidth="1.8" />
      <circle cx="100" cy="100" r="86.5" stroke="#6E1E2A" strokeWidth="1.1" />

      {/* Curved Top Text: CRUMB THEORY */}
      <text
        fill="#6E1E2A"
        fontSize="14.5"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="600"
        letterSpacing="3.8"
      >
        <textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">
          CRUMB THEORY
        </textPath>
      </text>

      {/* Curved Bottom Text: BAKING EDUCATION */}
      <text
        fill="#6E1E2A"
        fontSize="10.2"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontWeight="600"
        letterSpacing="3.4"
      >
        <textPath href={`#${uid}-bottom`} startOffset="50%" textAnchor="middle">
          BAKING EDUCATION
        </textPath>
      </text>

      {/* Separating Burgundy Dots */}
      <circle cx="24.5" cy="100" r="2.8" fill="#6E1E2A" />
      <circle cx="175.5" cy="100" r="2.8" fill="#6E1E2A" />

      {/* Delicate Botanical Leaf Sprig nestled in the lower curve of the C */}
      <g stroke="#6E1E2A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 96 154 C 76 154, 62 138, 53 114" />
        {/* Left-outer leaves */}
        <path d="M 65 135 C 53 135, 48 128, 45 123 C 52 123, 60 126, 65 135 Z" fill="#FAF6F0" />
        <path d="M 74 144 C 62 146, 56 142, 52 138 C 60 136, 68 138, 74 144 Z" fill="#FAF6F0" />
        <path d="M 83 151 C 72 156, 65 154, 62 151 C 69 147, 77 148, 83 151 Z" fill="#FAF6F0" />
        {/* Inner leaves */}
        <path d="M 56 121 C 50 112, 50 105, 52 101 C 57 107, 59 114, 56 121 Z" fill="#FAF6F0" />
        <path d="M 66 132 C 63 122, 65 116, 68 112 C 72 119, 71 126, 66 132 Z" fill="#FAF6F0" />
        <path d="M 78 143 C 77 134, 80 128, 83 125 C 86 132, 84 139, 78 143 Z" fill="#FAF6F0" />
      </g>

      {/* Interlocking Serif "C" */}
      <text
        x="56"
        y="129"
        fill="#6E1E2A"
        fontSize="82"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="500"
      >
        C
      </text>

      {/* Interlocking Serif "T" */}
      <text
        x="93"
        y="153"
        fill="#6E1E2A"
        fontSize="74"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="500"
      >
        T
      </text>
    </svg>
  );
}

/**
 * Displays the cleanly cropped circular Crumb Theory brand logo from the user's
 * uploaded seal (stripped of outer Instagram rings) with the custom vector SVG
 * as an automatic seamless fallback.
 */
export function CrumbTheorySeal({
  size = 48,
  className = '',
  preferSvg = false,
}: CrumbTheorySealProps) {
  const [imgError, setImgError] = useState(false);

  if (preferSvg || imgError) {
    return <CrumbTheorySealSvg size={size} className={className} />;
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 ring-1 ring-[#6E1E2A]/20 bg-[#FAF6F0] shadow-sm ${className}`}
    >
      <img
        src="/assets/crumb-theory-seal.png"
        alt="Crumb Theory Baking Education Logo"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover scale-[1.02]"
      />
    </div>
  );
}

/**
 * Subtle rotating circular seal badge for the Hero Showcase corner:
 * "100% EGGLESS • TESTED SCIENCE •"
 */
export function RotatingQualitySeal({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full glass-panel flex items-center justify-center select-none ${className}`}
      aria-label="100% Eggless, Tested Science"
    >
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full animate-seal-spin"
        aria-hidden="true"
      >
        <defs>
          <path
            id="eggless-science-circle"
            d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="63"
          fill="none"
          stroke="#6E1E2A"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          fill="#6E1E2A"
          fontSize="9.6"
          fontWeight="700"
          letterSpacing="2.45"
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          <textPath href="#eggless-science-circle" startOffset="0%">
            100% EGGLESS • TESTED SCIENCE •
          </textPath>
        </text>
      </svg>

      {/* Center Embossed Gold-Rimmed Monogram */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="font-serif text-lg font-semibold text-[#6E1E2A] leading-none">
          CT
        </span>
        <span className="mt-0.5 text-[9px] font-medium tracking-[0.2em] text-[#C59B43] uppercase">
          LAB
        </span>
      </div>
    </div>
  );
}
