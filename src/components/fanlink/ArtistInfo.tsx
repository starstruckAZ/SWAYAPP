
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Star, Image as ImageIcon, UserPlus, UserCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ArtistInfoProps {
  artistName: string; 
  loggedInFanUsername?: string; 
  loggedInFanPoints?: number;
  profilePictureUrl?: string;
  followerCount: number;
  isFollowing: boolean;
  onFollowToggle: () => void;
  isArtistProfileSetup: boolean; 
  isFanLoggedIn: boolean; // New prop to indicate if a fan is logged in
}

export function ArtistInfo({ 
  artistName, 
  loggedInFanUsername,
  loggedInFanPoints, 
  profilePictureUrl,
  followerCount,
  isFollowing,
  onFollowToggle,
  isArtistProfileSetup,
  isFanLoggedIn
}: ArtistInfoProps) {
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
      
      <div className="flex items-center space-x-6 text-foreground/90">
        {isFanLoggedIn && loggedInFanUsername && (
          <div className="flex items-center text-lg">
            <User className="w-6 h-6 mr-2 text-accent" />
            <span>Welcome, {loggedInFanUsername}!</span>
          </div>
        )}
        <div className="flex items-center text-lg">
          <Users className="w-6 h-6 mr-2 text-accent" />
          <span>{followerCount} Followers</span>
        </div>
      </div>

      {isFanLoggedIn && typeof loggedInFanPoints === 'number' && (
        <div className="flex items-center text-2xl font-semibold text-foreground">
          <Star className="w-7 h-7 mr-2 text-yellow-400 fill-yellow-400" />
          <span>{loggedInFanPoints} Points</span>
        </div>
      )}

      {isArtistProfileSetup && (
        <Button 
          onClick={onFollowToggle} 
          variant={isFollowing ? "secondary" : "default"}
          className="w-full max-w-xs mt-2 py-3 text-base"
          disabled={!isFanLoggedIn} // Disable if no fan is logged in
          title={!isFanLoggedIn ? "Login as a fan to follow" : (isFollowing ? `Unfollow ${artistName}` : `Follow ${artistName}`)}
        >
          {isFollowing ? (
            <>
              <UserCheck className="mr-2" /> Following
            </>
          ) : (
            <>
              <UserPlus className="mr-2" /> Follow
            </>
          )}
        </Button>
      )}
    </div>
  );
}
