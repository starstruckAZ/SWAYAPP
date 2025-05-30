
import { cn } from "@/lib/utils";

interface TuneSparkLogoProps {
  iconWidth?: number | string;
  iconHeight?: number | string;
  className?: string; // Class for the wrapper div
  textClassName?: string; // Class for the text part
}

export function TuneSparkLogo({ 
  iconWidth = 100, 
  iconHeight = 100, 
  className,
  textClassName 
}: TuneSparkLogoProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      {/* SVG Icon Part */}
      <svg
        viewBox="0 0 100 100" // Internal coordinate system
        xmlns="http://www.w3.org/2000/svg"
        width={iconWidth}
        height={iconHeight}
      >
        <defs>
          <linearGradient id="tsIconCircleGradient" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#0A1931', stopOpacity: 1 }} /> 
            <stop offset="100%" style={{ stopColor: '#185ADB', stopOpacity: 1 }} /> 
          </linearGradient>
          <radialGradient id="tsIconStarGradient" cx="0.45" cy="0.45" r="0.6" fx="0.35" fy="0.35">
              <stop offset="0%" style={{ stopColor: '#FFEB3B', stopOpacity: 1 }} />
              <stop offset="60%" style={{ stopColor: '#FFA000', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#FF6F00', stopOpacity: 1 }} />
          </radialGradient>
        </defs>
        <circle 
          cx="50" 
          cy="50" 
          r="48" 
          fill="url(#tsIconCircleGradient)" 
          stroke="white" 
          strokeWidth="1.5" 
        />
        <path 
          d="M12 50 C 28 30, 42 70, 60 53" 
          stroke="white" 
          strokeWidth="6.5" 
          fill="none" 
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path 
          d="M74.00 32.00 L80.26 46.12 L96.03 48.22 L83.01 58.68 L86.53 74.28 L74.00 66.00 L61.47 74.28 L64.99 58.68 L51.97 48.22 L67.74 46.12 Z"
          fill="url(#tsIconStarGradient)"
          stroke="#D50000"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      {/* Text Part */}
      <div className={cn(
        "mt-1 text-center font-geist-sans font-extrabold tracking-tighter italic", 
        "text-3xl sm:text-4xl", // Responsive font size
        textClassName
      )}>
        <span className="text-white">TUNE</span>
        <span className="text-orange-500">SPARK</span>
      </div>
    </div>
  );
}
