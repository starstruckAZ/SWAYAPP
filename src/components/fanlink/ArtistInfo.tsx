"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Star } from "lucide-react";

interface ArtistInfoProps {
  artistName: string;
  fanPoints: number;
}

export function ArtistInfo({ artistName, fanPoints }: ArtistInfoProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-3xl font-bold text-center text-primary">
          {artistName}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-2">
        <div className="flex items-center text-lg">
          <User className="w-6 h-6 mr-2 text-accent" />
          <span>Welcome, Fan!</span>
        </div>
        <div className="flex items-center text-2xl font-semibold">
          <Star className="w-7 h-7 mr-2 text-yellow-400 fill-yellow-400" />
          <span>{fanPoints} Points</span>
        </div>
      </CardContent>
    </Card>
  );
}
