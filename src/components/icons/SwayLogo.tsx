
import { cn } from "@/lib/utils";

interface SwayLogoProps {
  className?: string;
  textClassName?: string;
}

export function SwayLogo({ 
  className,
  textClassName 
}: SwayLogoProps) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <span 
        className={cn(
          "font-geist-sans font-extrabold tracking-tight",
          "text-4xl sm:text-5xl", 
          "text-orange-500", 
          textClassName
        )}
      >
        SWAY
      </span>
    </div>
  );
}
