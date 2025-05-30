
import type { SVGProps } from "react";

export function TuneSparkLogo(props: SVGProps<SVGSVGElement>) {
  // This SVG is an approximation of the provided logo.
  // For production, using an optimized SVG file might be preferable.
  return (
    <svg
      width="280" // Adjusted for a more compact header display
      height="160"
      viewBox="0 0 582 330"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        <linearGradient id="waveformGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#2563EB', stopOpacity: 1 }} />
        </linearGradient>
         <linearGradient id="sparkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#F97316', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#EA580C', stopOpacity: 1 }} />
        </linearGradient>
      </defs>

      {/* Waveform */}
      <path 
        d="M30 165 C 60 80, 100 40, 150 95 S 200 220, 250 170 S 300 80, 350 130 L 380 160 L 410 130 L 435 175 L450 160" 
        stroke="url(#waveformGradient)" 
        strokeWidth="22" 
        fill="none" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      
      {/* Spark */}
      <path 
        d="M450 160 L465 130 L480 160 L505 150 L480 160 L495 190 L480 160 L455 170 L480 160 Z 
           M430 115 L480 160 L435 205 L480 160 Z
           M530 115 L480 160 L525 205 L480 160 Z"
        fill="url(#sparkGradient)"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Text "Tune" (Orange) */}
      <text 
        x="50" 
        y="295" 
        fontFamily="var(--font-geist-sans), Arial, sans-serif" 
        fontSize="90" 
        fill="#F97316" 
        fontWeight="bold"
        letterSpacing="-2"
      >
        Tune
      </text>
      {/* Text "Spark" (Light Gray/White) */}
      <text 
        x="265" 
        y="295" 
        fontFamily="var(--font-geist-sans), Arial, sans-serif" 
        fontSize="90" 
        fill="#E5E7EB"  // A light gray, close to white
        fontWeight="bold"
        letterSpacing="-2"
      >
        Spark
      </text>
    </svg>
  );
}
