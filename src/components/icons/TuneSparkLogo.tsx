
import type { SVGProps } from "react";

export function TuneSparkLogo(props: SVGProps<SVGSVGElement>) {
  const { width = 100, height = 100, ...restProps } = props; // Default size for the icon
  return (
    <svg
      viewBox="0 0 100 100" // Internal coordinate system
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      {...restProps}
    >
      <defs>
        <linearGradient id="tsIconCircleGradient" x1="50%" y1="0%" x2="50%" y2="100%">
          {/* Dark blue at the top, to a brighter blue at the bottom */}
          <stop offset="0%" style={{ stopColor: '#0A1931', stopOpacity: 1 }} /> 
          <stop offset="100%" style={{ stopColor: '#185ADB', stopOpacity: 1 }} /> 
        </linearGradient>
        <radialGradient id="tsIconStarGradient" cx="0.45" cy="0.45" r="0.6" fx="0.35" fy="0.35">
            {/* Gradient for the star: yellow center, to orange, to redish edge */}
            <stop offset="0%" style={{ stopColor: '#FFEB3B' /* Bright Yellow */, stopOpacity: 1 }} />
            <stop offset="60%" style={{ stopColor: '#FFA000' /* Orange */, stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#FF6F00' /* Deep Orange/Reddish */, stopOpacity: 1 }} />
        </radialGradient>
      </defs>

      {/* Main Circle background */}
      <circle 
        cx="50" 
        cy="50" 
        r="48" 
        fill="url(#tsIconCircleGradient)" 
        stroke="white" 
        strokeWidth="1.5" 
      />

      {/* Waveform path */}
      {/* A bezier curve representing the wave */}
      <path 
        d="M12 50 C 28 30, 42 70, 60 53" 
        stroke="white" 
        strokeWidth="6.5" 
        fill="none" 
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Star path - 5 points, positioned and slightly rotated */}
      {/* This path creates a star shape. Values are coordinates. */}
      <path 
        d="M74.00 32.00 L80.26 46.12 L96.03 48.22 L83.01 58.68 L86.53 74.28 L74.00 66.00 L61.47 74.28 L64.99 58.68 L51.97 48.22 L67.74 46.12 Z"
        fill="url(#tsIconStarGradient)"
        stroke="#D50000" // Red outline for the star
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
