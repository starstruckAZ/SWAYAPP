
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Apple, Youtube, Settings, Music2, Link as LinkIconLucide, Heart, MessageCircle, UserCircle, UserPlus, UserCheck, Users } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import { TuneSparkLogo } from "@/components/icons/TuneSparkLogo";
import type { Fan as FanType, StreamingPlatform, ArtistProfile, Post, AppUser } from "@/lib/types"; // Renamed Fan to FanType to avoid conflict
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const DEFAULT_ARTIST_PROFILE_ID_FOR_FAN_PAGE = "defaultTuneSparkArtist"; // In a real app, this would be dynamic
const ARTIST_PROFILE_BASE_KEY = "tunespark-artistProfile";
const ARTIST_POSTS_BASE_KEY = "tunespark-artistPosts";

const USERS_KEY = "tunespark-users";
const CURRENT_USER_KEY = "tunespark-currentUser";
const LEADERBOARD_KEY = "tunespark-leaderboard";

const POINTS_FOR_LINK_CLICK = 5; // Default points for any link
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
  const router = useRouter();
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  const [users, setUsers] = useLocalStorage<AppUser[]>(USERS_KEY, []);
  const [leaderboard, setLeaderboard] = useLocalStorage<FanType[]>(LEADERBOARD_KEY, []);
  
  // For fan page, we load a specific artist's profile and posts.
  // In a multi-artist platform, this ID would come from the route or user selection.
  const [artistProfile, setArtistProfile] = useLocalStorage<ArtistProfile | null>(
    `${ARTIST_PROFILE_BASE_KEY}-${DEFAULT_ARTIST_PROFILE_ID_FOR_FAN_PAGE}`, 
    null
  );
  const [artistPosts, setArtistPosts] = useLocalStorage<Post[]>(
    `${ARTIST_POSTS_BASE_KEY}-${DEFAULT_ARTIST_PROFILE_ID_FOR_FAN_PAGE}`,
    []
  );
  
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if(isMounted && (!currentUser || currentUser.role !== 'fan')) {
      router.push('/login');
    }
  }, [isMounted, currentUser, router]);

  const fanUser = useMemo(() => {
    if (currentUser && currentUser.role === 'fan') {
      return currentUser as FanType;
    }
    return null;
  }, [currentUser]);

  const updateLeaderboard = (fanToUpdate: FanType) => {
    if (!fanToUpdate || !fanToUpdate.username) return;

    setLeaderboard(prevLeaderboard => {
      const existingFanIndex = prevLeaderboard.findIndex(f => f.id === fanToUpdate.id);
      let newLeaderboard;
      if (existingFanIndex !== -1) {
        newLeaderboard = prevLeaderboard.map((f, index) => 
          index === existingFanIndex ? { ...fanToUpdate } : f
        );
      } else {
        newLeaderboard = [...prevLeaderboard, { ...fanToUpdate }];
      }
      return newLeaderboard.sort((a, b) => b.points - a.points).slice(0, 10);
    });
  };
  
  const updateUserPoints = (userId: string, pointsToAdd: number): FanType | null => {
    let updatedFan: FanType | null = null;
    setUsers(prevUsers => {
      const newUsers = prevUsers.map(u => {
        if (u.id === userId && u.role === 'fan') {
          updatedFan = { ...u, points: (u as FanType).points + pointsToAdd } as FanType;
          return updatedFan;
        }
        return u;
      });
      return newUsers;
    });
    
    if (updatedFan) {
       // Also update currentUser if it's the one being changed
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(updatedFan);
      }
      updateLeaderboard(updatedFan);
    }
    return updatedFan;
  };


  const handleLinkClick = (pointsAwarded: number, platformName: string) => {
    if (!fanUser) {
      router.push('/login');
      toast({ title: "Login Required", description: "Please login as a fan to earn points!"});
      return;
    }
    const updatedFan = updateUserPoints(fanUser.id, pointsAwarded);
    if (updatedFan) {
      toast({
        title: "Points Awarded!",
        description: `You earned ${pointsAwarded} points for visiting ${platformName}. Total: ${updatedFan.points}`,
      });
    }
  };

  const isFollowing = useMemo(() => {
    if (!artistProfile || !fanUser) return false;
    return artistProfile.followers?.includes(fanUser.id) || false;
  }, [artistProfile, fanUser]);

  const handleFollowToggle = () => {
    if (!fanUser) {
      router.push('/login');
      toast({ title: "Login Required", description: "Please login as a fan to follow artists!" });
      return;
    }
    if (!artistProfile) {
        toast({ title: "Artist Not Found", description: "Cannot follow at this time.", variant: "destructive" });
        return;
    }

    let newFollowers = [...(artistProfile.followers || [])];
    let fanPointsChanged = false;

    if (isFollowing) {
      newFollowers = newFollowers.filter(id => id !== fanUser.id);
      // Optionally: Deduct points for unfollowing? For now, no.
      toast({ title: "Unfollowed", description: `You are no longer following ${artistProfile.name}.` });
    } else {
      newFollowers.push(fanUser.id);
      updateUserPoints(fanUser.id, POINTS_FOR_FOLLOW);
      fanPointsChanged = true; // Points were added
      toast({ title: "Followed!", description: `You are now following ${artistProfile.name}. +${POINTS_FOR_FOLLOW} points!` });
    }
    
    // Update artist profile in its own local storage
    const updatedArtistProfile = { ...artistProfile, followers: newFollowers };
    const artistProfileKey = `${ARTIST_PROFILE_BASE_KEY}-${DEFAULT_ARTIST_PROFILE_ID_FOR_FAN_PAGE}`;
    localStorage.setItem(artistProfileKey, JSON.stringify(updatedArtistProfile)); // Direct update for simplicity here
    setArtistProfile(updatedArtistProfile); // Update state

    // No need to call updateLeaderboard here if updateUserPoints already does it
  };


  const displayedArtistName = useMemo(() => artistProfile?.name || "TuneSpark Artist", [artistProfile]);
  const displayedProfilePicture = useMemo(() => artistProfile?.profilePictureDataUrl, [artistProfile]);
  const followerCount = useMemo(() => artistProfile?.followers?.length || 0, [artistProfile]);
  const isArtistProfileSetup = useMemo(() => !!artistProfile?.name, [artistProfile]);


  const streamingPlatforms: StreamingPlatform[] = useMemo(() => {
    const defaultPlatforms: StreamingPlatform[] = [
      { name: "Spotify", url: "https://open.spotify.com", icon: <SpotifyIcon className="w-7 h-7" />, points: POINTS_FOR_LINK_CLICK },
      { name: "Apple Music", url: "https://music.apple.com", icon: <Apple className="w-7 h-7" />, points: POINTS_FOR_LINK_CLICK },
      { name: "YouTube Music", url: "https://music.youtube.com", icon: <Youtube className="w-7 h-7" />, points: POINTS_FOR_LINK_CLICK },
    ];

    if (artistProfile && artistProfile.links.length > 0) {
      return artistProfile.links.map(link => ({
        name: link.name,
        url: link.url,
        icon: getPlatformIcon(link.name),
        points: POINTS_FOR_LINK_CLICK, 
      }));
    }
    return defaultPlatforms;
  }, [artistProfile]);


  if (!isMounted || !fanUser) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <TuneSparkLogo />
          <p className="text-center text-xl mt-4">Loading your TuneSpark experience...</p>
          <div className="animate-pulse bg-card p-6 rounded-lg h-40 w-full mt-8"></div> 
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
            <Link href="/login" passHref>
              <Button variant="ghost" size="icon" aria-label="Account Settings">
                <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
              </Button>
            </Link>
          </div>
        </header>

        <ArtistInfo 
          artistName={displayedArtistName} 
          fanPoints={fanUser.points}
          fanUsername={fanUser.username}
          profilePictureUrl={displayedProfilePicture}
          followerCount={followerCount}
          isFollowing={isFollowing}
          onFollowToggle={handleFollowToggle}
          isArtistProfileSetup={isArtistProfileSetup}
        />

        <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />

        {artistPosts.sort((a,b) => b.timestamp - a.timestamp).map(post => (
          <Card key={post.id} className="w-full shadow-lg">
            <CardHeader>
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
            <CardContent>
              <p className="text-foreground whitespace-pre-wrap mb-3">{post.message}</p>
              {post.photoDataUrl && (
                <div className="my-3 rounded-lg overflow-hidden border">
                  <Image src={post.photoDataUrl} alt="Post image" width={600} height={400} className="object-contain w-full" data-ai-hint="post image content"/>
                </div>
              )}
            </CardContent>
            <CardFooter className="p-0 mt-3 flex justify-between items-center text-muted-foreground px-6 pb-4">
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

        <Leaderboard fans={leaderboard} currentFanId={fanUser.id} />
        
        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {displayedArtistName} on TuneSpark. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}
