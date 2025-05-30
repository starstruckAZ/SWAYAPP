"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Apple, Youtube, Settings, Music2, Link as LinkIconLucide } from "lucide-react";
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import type { Fan, StreamingPlatform, ArtistProfile, ArtistLink } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const DEFAULT_ARTIST_NAME = "DJ SparkleMotion";
const CURRENT_FAN_ID_KEY = "fanlinkhub-currentFanId";
const FAN_POINTS_KEY = "fanlinkhub-fanPoints";
const LEADERBOARD_KEY = "fanlinkhub-leaderboard";
const FAN_NAME_KEY = "fanlinkhub-fanName";
const ARTIST_PROFILE_KEY = "fanlinkhub-artistProfile";

// Helper to get icon for a platform
const getPlatformIcon = (platformName: string): React.ReactNode => {
  const lowerCaseName = platformName.toLowerCase();
  if (lowerCaseName.includes("spotify")) {
    return <SpotifyIcon className="w-7 h-7" />;
  }
  if (lowerCaseName.includes("apple music")) {
    return <Apple className="w-7 h-7" />;
  }
  if (lowerCaseName.includes("youtube") || lowerCaseName.includes("yt music")) {
    return <Youtube className="w-7 h-7" />;
  }
  if (lowerCaseName.includes("soundcloud")) {
    // Placeholder for SoundCloud, lucide-react doesn't have it by default
    return <Music2 className="w-7 h-7" />; 
  }
  // Add more specific icons here for other platforms
  return <LinkIconLucide className="w-7 h-7" />; // Generic link icon
};


export default function FanLinkHubPage() {
  const [currentFanId, setCurrentFanId] = useLocalStorage<string | null>(CURRENT_FAN_ID_KEY, null);
  const [fanName, setFanName] = useLocalStorage<string | null>(FAN_NAME_KEY, null);
  const [fanPoints, setFanPoints] = useLocalStorage<number>(FAN_POINTS_KEY, 0);
  const [leaderboard, setLeaderboard] = useLocalStorage<Fan[]>(LEADERBOARD_KEY, []);
  const [artistProfile, setArtistProfile] = useLocalStorage<ArtistProfile | null>(ARTIST_PROFILE_KEY, null);
  
  const [isMounted, setIsMounted] = useState(false);
  const [tempFanName, setTempFanName] = useState("");
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    if (!currentFanId) {
      const newId = `fan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setCurrentFanId(newId);
    }
  }, [currentFanId, setCurrentFanId]);

  useEffect(() => {
    if(isMounted && !fanName && currentFanId) {
      setIsNameModalOpen(true);
    }
  }, [isMounted, fanName, currentFanId]);

  const handleSetFanName = () => {
    if (tempFanName.trim()) {
      setFanName(tempFanName.trim());
      updateLeaderboard(tempFanName.trim(), fanPoints);
      setIsNameModalOpen(false);
      setTempFanName("");
    } else {
      toast({
        title: "Name Required",
        description: "Please enter your name to join the leaderboard.",
        variant: "destructive",
      });
    }
  };

  const updateLeaderboard = (name: string, points: number) => {
    if (!currentFanId || !name) return;

    setLeaderboard(prevLeaderboard => {
      const existingFanIndex = prevLeaderboard.findIndex(f => f.id === currentFanId);
      let newLeaderboard;
      if (existingFanIndex !== -1) {
        newLeaderboard = prevLeaderboard.map((f, index) => 
          index === existingFanIndex ? { ...f, name, points } : f
        );
      } else {
        newLeaderboard = [...prevLeaderboard, { id: currentFanId, name, points }];
      }
      return newLeaderboard.sort((a, b) => b.points - a.points).slice(0, 10); // Keep top 10
    });
  };

  const handleLinkClick = (pointsAwarded: number, platformName: string) => {
    if (!fanName) {
      setIsNameModalOpen(true);
      toast({ title: "Set Your Name", description: "Please set your name to earn points!"});
      return;
    }
    const newPoints = fanPoints + pointsAwarded;
    setFanPoints(newPoints);
    updateLeaderboard(fanName, newPoints);
    toast({
      title: "Points Awarded!",
      description: `You earned ${pointsAwarded} points for visiting ${platformName}. Total: ${newPoints}`,
    });
  };

  const displayedArtistName = useMemo(() => artistProfile?.name || DEFAULT_ARTIST_NAME, [artistProfile]);
  const displayedProfilePicture = useMemo(() => artistProfile?.profilePictureDataUrl, [artistProfile]);

  const streamingPlatforms: StreamingPlatform[] = useMemo(() => {
    const defaultPlatforms: StreamingPlatform[] = [
      { name: "Spotify", url: "https://open.spotify.com", icon: <SpotifyIcon className="w-7 h-7" />, points: 10 },
      { name: "Apple Music", url: "https://music.apple.com", icon: <Apple className="w-7 h-7" />, points: 10 },
      { name: "YouTube Music", url: "https://music.youtube.com", icon: <Youtube className="w-7 h-7" />, points: 8 },
    ];

    if (artistProfile && artistProfile.links.length > 0) {
      return artistProfile.links.map(link => ({
        name: link.name,
        url: link.url,
        icon: getPlatformIcon(link.name),
        points: 5, // Default points for custom links, can be adjusted
      }));
    }
    return defaultPlatforms;
  }, [artistProfile]);


  if (!isMounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="animate-pulse bg-card p-6 rounded-lg h-40 w-full"></div> {/* Adjusted height for artist info */}
          <div className="animate-pulse bg-card p-6 rounded-lg h-48 w-full"></div>
          <div className="animate-pulse bg-card p-6 rounded-lg h-64 w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center py-6 relative">
          <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            FanLink Hub
          </h1>
          <div className="absolute top-4 right-0">
            <Link href="/artist-admin" passHref>
              <Button variant="ghost" size="icon" aria-label="Artist Admin Settings">
                <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
              </Button>
            </Link>
          </div>
        </header>

        <ArtistInfo 
          artistName={displayedArtistName} 
          fanPoints={fanPoints}
          profilePictureUrl={displayedProfilePicture} 
        />

        <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />

        <Leaderboard fans={leaderboard} currentFanId={currentFanId} />
        
        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {displayedArtistName}. All rights reserved.</p>
        </footer>
      </div>

      <AlertDialog open={isNameModalOpen} onOpenChange={setIsNameModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Welcome to FanLink Hub!</AlertDialogTitle>
            <AlertDialogDescription>
              Please enter your name to appear on the leaderboard and track your points.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input 
            placeholder="Your Name" 
            value={tempFanName}
            onChange={(e) => setTempFanName(e.target.value)}
            className="my-4"
          />
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleSetFanName} disabled={!tempFanName.trim()}>
              Save Name
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </main>
  );
}
