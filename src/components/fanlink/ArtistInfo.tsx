"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Star, Image as ImageIcon } from "lucide-react"; // Added ImageIcon for fallback

interface ArtistInfoProps {
  artistName: string;
  fanPoints: number;
  profilePictureUrl?: string;
}

export function ArtistInfo({ artistName, fanPoints, profilePictureUrl }: ArtistInfoProps) {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="pb-2 items-center"> {/* Centering items in header */}
        {profilePictureUrl ? (
          <Avatar className="w-24 h-24 mb-3 border-2 border-primary shadow-md">
            <AvatarImage src={profilePictureUrl} alt={artistName} data-ai-hint="artist profile"/>
            <AvatarFallback>
              {artistName?.substring(0, 2).toUpperCase() || <User />}
            </AvatarFallback>
          </Avatar>
        ) : (
           <Avatar className="w-24 h-24 mb-3 border-2 border-muted shadow-md">
            <AvatarFallback className="bg-muted/50">
              <ImageIcon className="w-12 h-12 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
        )}
        <CardTitle className="text-3xl font-bold text-center text-primary">
          {artistName || "Artist Name"}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-2 pt-2"> {/* Added pt-2 for spacing */}
        <div className="flex items-center text-lg">
          <User className="w-6 h-6 mr-2 text-accent" />
          <span>Welcome, Fan!</span> {/* This could be dynamic if fan name is available */}
        </div>
        <div className="flex items-center text-2xl font-semibold">
          <Star className="w-7 h-7 mr-2 text-yellow-400 fill-yellow-400" />
          <span>{fanPoints} Points</span>
        </div>
      </CardContent>
    </Card>
  );
}
