"use client";

import type { StreamingPlatform } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface StreamingLinkProps {
  platform: StreamingPlatform;
  onLinkClick: (points: number, platformName: string) => void;
}

export function StreamingLink({ platform, onLinkClick }: StreamingLinkProps) {
  const handleClick = () => {
    onLinkClick(platform.points, platform.name);
    window.open(platform.url, "_blank");
  };

  return (
    <Button
      variant="outline"
      className="w-full justify-start p-4 text-lg h-auto hover:bg-accent/20 transform transition-all duration-200 hover:scale-105 group"
      onClick={handleClick}
    >
      <div className="flex items-center w-full">
        <span className="mr-3 text-accent group-hover:text-primary transition-colors duration-200">{platform.icon}</span>
        <span className="flex-grow text-left">{platform.name}</span>
        <ExternalLink className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-accent transition-colors duration-200" />
      </div>
    </Button>
  );
}
