"use client";

import { useState, useEffect, useMemo } from "react";
import { Apple, Youtube } from "lucide-react";
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { AIPostIdeaGenerator } from "@/components/fanlink/AIPostIdeaGenerator";
import { AIContentCreator } from "@/components/fanlink/AIContentCreator";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import type { Fan, StreamingPlatform } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const ARTIST_NAME = "DJ SparkleMotion";
const CURRENT_FAN_ID_KEY = "fanlinkhub-currentFanId";
const FAN_POINTS_KEY = "fanlinkhub-fanPoints";
const LEADERBOARD_KEY = "fanlinkhub-leaderboard";
const FAN_NAME_KEY = "fanlinkhub-fanName";


export default function FanLinkHubPage() {
  const [currentFanId, setCurrentFanId] = useLocalStorage<string | null>(CURRENT_FAN_ID_KEY, null);
  const [fanName, setFanName] = useLocalStorage<string | null>(FAN_NAME_KEY, null);
  const [fanPoints, setFanPoints] = useLocalStorage<number>(FAN_POINTS_KEY, 0);
  const [leaderboard, setLeaderboard] = useLocalStorage<Fan[]>(LEADERBOARD_KEY, []);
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

  const streamingPlatforms: StreamingPlatform[] = useMemo(() => [
    { name: "Spotify", url: "https://open.spotify.com", icon: <SpotifyIcon className="w-7 h-7" />, points: 10 },
    { name: "Apple Music", url: "https://music.apple.com", icon: <Apple className="w-7 h-7" />, points: 10 },
    { name: "YouTube Music", url: "https://music.youtube.com", icon: <Youtube className="w-7 h-7" />, points: 8 },
  ], []);


  if (!isMounted) {
    // Render nothing or a loading skeleton on the server / during first client render to avoid hydration mismatch
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="animate-pulse bg-card p-6 rounded-lg h-32 w-full"></div>
          <div className="animate-pulse bg-card p-6 rounded-lg h-48 w-full"></div>
          <div className="animate-pulse bg-card p-6 rounded-lg h-64 w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center py-6">
          <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            FanLink Hub
          </h1>
        </header>

        <ArtistInfo artistName={ARTIST_NAME} fanPoints={fanPoints} />

        <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />

        <Leaderboard fans={leaderboard} currentFanId={currentFanId} />
        
        <Separator className="my-8 bg-border/50" />

        <div className="space-y-8">
          <AIPostIdeaGenerator artistName={ARTIST_NAME} fanEngagementPoints={fanPoints} />
          <AIContentCreator artistName={ARTIST_NAME} />
        </div>

        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {ARTIST_NAME}. All rights reserved.</p>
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
