
"use client";

import type { StreamingPlatform } from "@/lib/types";
import { StreamingLink } from "./StreamingLink";
// Removed Card, CardHeader, CardTitle, Music icon import as title is removed

interface StreamingLinksProps {
  platforms: StreamingPlatform[];
  onLinkClick: (points: number, platformName: string) => void;
}

export function StreamingLinks({ platforms, onLinkClick }: StreamingLinksProps) {
  return (
    <div className="w-full space-y-3">
      {platforms.map((platform) => (
        <StreamingLink
          key={platform.name}
          platform={platform}
          onLinkClick={onLinkClick}
        />
      ))}
    </div>
  );
}
