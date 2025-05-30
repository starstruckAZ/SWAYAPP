"use client";

import type { StreamingPlatform } from "@/lib/types";
import { StreamingLink } from "./StreamingLink";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music } from "lucide-react";

interface StreamingLinksProps {
  platforms: StreamingPlatform[];
  onLinkClick: (points: number, platformName: string) => void;
}

export function StreamingLinks({ platforms, onLinkClick }: StreamingLinksProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-2xl">
          <Music className="w-6 h-6 mr-2 text-primary" />
          Listen Now
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {platforms.map((platform) => (
          <StreamingLink
            key={platform.name}
            platform={platform}
            onLinkClick={onLinkClick}
          />
        ))}
      </CardContent>
    </Card>
  );
}
