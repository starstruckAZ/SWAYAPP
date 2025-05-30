
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Star, Image as ImageIcon } from "lucide-react";

interface ArtistInfoProps {
  artistName: string;
  fanPoints: number;
  profilePictureUrl?: string;
}

export function ArtistInfo({ artistName, fanPoints, profilePictureUrl }: ArtistInfoProps) {
  return (
    <div className="w-full flex flex-col items-center text-center py-4 space-y-3">
      {profilePictureUrl ? (
        <Avatar className="w-28 h-28 border-2 border-primary shadow-lg">
          <AvatarImage src={profilePictureUrl} alt={artistName} data-ai-hint="artist profile"/>
          <AvatarFallback>
            {artistName?.substring(0, 2).toUpperCase() || <User />}
          </AvatarFallback>
        </Avatar>
      ) : (
        <Avatar className="w-28 h-28 border-2 border-muted shadow-lg">
          <AvatarFallback className="bg-muted/50">
            <ImageIcon className="w-14 h-14 text-muted-foreground" />
          </AvatarFallback>
        </Avatar>
      )}
      <h2 className="text-3xl font-bold text-primary">
        {artistName || "Artist Name"}
      </h2>
      <div className="flex items-center text-lg text-foreground/90">
        <User className="w-6 h-6 mr-2 text-accent" />
        <span>Welcome, Fan!</span>
      </div>
      <div className="flex items-center text-2xl font-semibold text-foreground">
        <Star className="w-7 h-7 mr-2 text-yellow-400 fill-yellow-400" />
        <span>{fanPoints} Points</span>
      </div>
    </div>
  );
}
