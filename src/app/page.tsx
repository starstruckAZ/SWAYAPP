
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Apple, Youtube, Settings, Music2, Link as LinkIconLucide, Heart, MessageCircle, UserCircle, UserPlus, UserCheck, Users } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import { TuneSparkLogo } from "@/components/icons/TuneSparkLogo";
import type { Fan, StreamingPlatform, ArtistProfile, Post } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const DEFAULT_ARTIST_NAME = "Your Favorite Artist";
const CURRENT_FAN_ID_KEY = "tunespark-currentFanId";
const FAN_POINTS_KEY = "tunespark-fanPoints";
const LEADERBOARD_KEY = "tunespark-leaderboard";
const FAN_NAME_KEY = "tunespark-fanName";
const ARTIST_PROFILE_KEY = "tunespark-artistProfile";
const ARTIST_POSTS_KEY = "tunespark-artistPosts";

const POINTS_FOR_FOLLOW = 15;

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
    return <Music2 className="w-7 h-7" />;
  }
  return <LinkIconLucide className="w-7 h-7" />;
};


export default function TuneSparkPage() {
  const [currentFanId, setCurrentFanId] = useLocalStorage<string | null>(CURRENT_FAN_ID_KEY, null);
  const [fanName, setFanName] = useLocalStorage<string | null>(FAN_NAME_KEY, null);
  const [fanPoints, setFanPoints] = useLocalStorage<number>(FAN_POINTS_KEY, 0);
  const [leaderboard, setLeaderboard] = useLocalStorage<Fan[]>(LEADERBOARD_KEY, []);
  const [artistProfile, setArtistProfile] = useLocalStorage<ArtistProfile | null>(ARTIST_PROFILE_KEY, null);
  const [artistPosts, setArtistPosts] = useLocalStorage<Post[]>(ARTIST_POSTS_KEY, []);
  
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
      updateLeaderboard(tempFanName.trim(), fanPoints, currentFanId);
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

  const updateLeaderboard = (name: string, points: number, fanIdToUpdate: string | null) => {
    if (!fanIdToUpdate || !name) return;

    setLeaderboard(prevLeaderboard => {
      const existingFanIndex = prevLeaderboard.findIndex(f => f.id === fanIdToUpdate);
      let newLeaderboard;
      if (existingFanIndex !== -1) {
        newLeaderboard = prevLeaderboard.map((f, index) => 
          index === existingFanIndex ? { ...f, name, points } : f
        );
      } else {
        newLeaderboard = [...prevLeaderboard, { id: fanIdToUpdate, name, points }];
      }
      return newLeaderboard.sort((a, b) => b.points - a.points).slice(0, 10);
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
    if (fanName && currentFanId) updateLeaderboard(fanName, newPoints, currentFanId);
    toast({
      title: "Points Awarded!",
      description: `You earned ${pointsAwarded} points for visiting ${platformName}. Total: ${newPoints}`,
    });
  };

  const isFollowing = useMemo(() => {
    if (!artistProfile || !currentFanId) return false;
    return artistProfile.followers?.includes(currentFanId) || false;
  }, [artistProfile, currentFanId]);

  const handleFollowToggle = () => {
    if (!currentFanId) {
      toast({ title: "Error", description: "Fan ID not found. Please refresh.", variant: "destructive" });
      return;
    }
    if (!fanName) {
      setIsNameModalOpen(true);
      toast({ title: "Set Your Name", description: "Please set your name to follow artists!" });
      return;
    }
    if (!artistProfile) {
        toast({ title: "Artist Not Found", description: "Cannot follow at this time.", variant: "destructive" });
        return;
    }

    let newFollowers = [...(artistProfile.followers || [])];
    let newFanPoints = fanPoints;

    if (isFollowing) {
      newFollowers = newFollowers.filter(id => id !== currentFanId);
      // Optional: Deduct points for unfollowing, or no change. For now, no change.
      toast({ title: "Unfollowed", description: `You are no longer following ${artistProfile.name}.` });
    } else {
      newFollowers.push(currentFanId);
      newFanPoints += POINTS_FOR_FOLLOW;
      setFanPoints(newFanPoints);
      toast({ title: "Followed!", description: `You are now following ${artistProfile.name}. +${POINTS_FOR_FOLLOW} points!` });
    }
    
    setArtistProfile(prev => prev ? { ...prev, followers: newFollowers } : null);
    if (fanName) updateLeaderboard(fanName, newFanPoints, currentFanId);
  };


  const displayedArtistName = useMemo(() => artistProfile?.name || DEFAULT_ARTIST_NAME, [artistProfile]);
  const displayedProfilePicture = useMemo(() => artistProfile?.profilePictureDataUrl, [artistProfile]);
  const followerCount = useMemo(() => artistProfile?.followers?.length || 0, [artistProfile]);
  const isArtistProfileSetup = useMemo(() => !!artistProfile?.name, [artistProfile]);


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
        points: 5, 
      }));
    }
    return defaultPlatforms;
  }, [artistProfile]);


  if (!isMounted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="animate-pulse bg-card p-6 rounded-lg h-40 w-full"></div> 
          <div className="animate-pulse bg-card p-6 rounded-lg h-48 w-full"></div>
          <div className="animate-pulse bg-card p-6 rounded-lg h-64 w-full"></div>
          <div className="animate-pulse bg-card p-6 rounded-lg h-80 w-full mt-8"></div>
        </div>
      </div>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center py-6 relative">
          <div className="flex justify-center">
            <TuneSparkLogo />
          </div>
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
          followerCount={followerCount}
          isFollowing={isFollowing}
          onFollowToggle={handleFollowToggle}
          isArtistProfileSetup={isArtistProfileSetup}
        />

        <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />

        {artistPosts.length > 0 && (
          <Card className="w-full shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Artist Updates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {artistPosts.sort((a,b) => b.timestamp - a.timestamp).map(post => (
                <Card key={post.id} className="bg-card-foreground/5 p-4 rounded-lg shadow-md">
                  <CardHeader className="p-0 mb-3">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10 border">
                        <AvatarImage src={post.artistProfilePictureUrl} alt={post.artistName} data-ai-hint="artist profile"/>
                        <AvatarFallback>
                          {post.artistName?.substring(0,1).toUpperCase() || <UserCircle size={20}/>}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-foreground">{post.artistName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-foreground whitespace-pre-wrap mb-3">{post.message}</p>
                    {post.photoDataUrl && (
                      <div className="my-3 rounded-lg overflow-hidden border">
                        <Image src={post.photoDataUrl} alt="Post image" width={600} height={400} className="object-contain w-full" data-ai-hint="post image content"/>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="p-0 mt-3 flex justify-between items-center text-muted-foreground">
                     <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-red-500">
                            <Heart className="w-5 h-5 group-hover:fill-red-500" /> <span>{post.likes.length}</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-blue-500">
                            <MessageCircle className="w-5 h-5 group-hover:fill-blue-500" /> <span>{post.comments.length}</span>
                        </Button>
                     </div>
                  </CardFooter>
                </Card>
              ))}
            </CardContent>
          </Card>
        )}

        <Leaderboard fans={leaderboard} currentFanId={currentFanId} />
        
        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {displayedArtistName} on TuneSpark. All rights reserved.</p>
        </footer>
      </div>

      <AlertDialog open={isNameModalOpen} onOpenChange={setIsNameModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Welcome to TuneSpark!</AlertDialogTitle>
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
