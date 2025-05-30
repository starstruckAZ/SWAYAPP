
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Apple, Youtube, Settings, Music2, Link as LinkIconLucide, Heart, MessageCircle, UserCircle } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { SpotifyIcon } from "@/components/icons/SpotifyIcon";
import { TuneSparkLogo } from "@/components/icons/TuneSparkLogo";
import type { Fan as FanType, StreamingPlatform, ArtistProfile, Post, AppUser } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const DEFAULT_ARTIST_PROFILE_ID_FOR_FAN_PAGE = "defaultTuneSparkArtist"; 
const ARTIST_PROFILE_BASE_KEY = "tunespark-artistProfile";
const ARTIST_POSTS_BASE_KEY = "tunespark-artistPosts";

const USERS_KEY = "tunespark-users";
const CURRENT_USER_KEY = "tunespark-currentUser";
const LEADERBOARD_KEY = "tunespark-leaderboard";

const POINTS_FOR_LINK_CLICK = 5; 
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

  // Derived state for the fan user, if one is logged in and their role is 'fan'
  const fanUser = useMemo(() => {
    if (currentUser && currentUser.role === 'fan') {
      return currentUser as FanType;
    }
    return null; // Will be null if no user, or if user is an artist
  }, [currentUser]);

  useEffect(() => {
    // Only redirect to login if absolutely no one is logged in.
    // If an artist is logged in (currentUser exists but currentUser.role is 'artist'),
    // they can still view the page (as a preview), fanUser will be null.
    if (isMounted && !currentUser) {
      router.push('/login');
    }
  }, [isMounted, currentUser, router]);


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
      // If the updated user is the current user, update the currentUser state
      if (currentUser && currentUser.id === userId) {
        setCurrentUser(updatedFan);
      }
      updateLeaderboard(updatedFan);
    }
    return updatedFan;
  };


  const handleLinkClick = (pointsAwarded: number, platformName: string) => {
    if (!fanUser) { // Check if a fan is logged in
      toast({ title: "Preview Mode", description: "Login as a fan to earn points!"});
      return;
    }
    const updatedFanUser = updateUserPoints(fanUser.id, pointsAwarded);
    if (updatedFanUser) {
      toast({
        title: "Points Awarded!",
        description: `You earned ${pointsAwarded} points for visiting ${platformName}. Total: ${updatedFanUser.points}`,
      });
    }
  };

  const isFollowing = useMemo(() => {
    if (!artistProfile || !fanUser) return false; // Check if a fan is logged in
    return artistProfile.followers?.includes(fanUser.id) || false;
  }, [artistProfile, fanUser]);

  const handleFollowToggle = () => {
    if (!fanUser) { // Check if a fan is logged in
      toast({ title: "Preview Mode", description: "Login as a fan to follow artists!" });
      return;
    }
    if (!artistProfile) {
        toast({ title: "Artist Not Found", description: "Cannot follow at this time.", variant: "destructive" });
        return;
    }

    let newFollowers = [...(artistProfile.followers || [])];
    let fanPointsAwarded = 0;

    if (isFollowing) {
      newFollowers = newFollowers.filter(id => id !== fanUser.id);
      toast({ title: "Unfollowed", description: `You are no longer following ${artistProfile.name}.` });
    } else {
      newFollowers.push(fanUser.id);
      fanPointsAwarded = POINTS_FOR_FOLLOW;
      toast({ title: "Followed!", description: `You are now following ${artistProfile.name}. +${POINTS_FOR_FOLLOW} points!` });
    }
    
    const updatedArtistProfile = { ...artistProfile, followers: newFollowers };
    setArtistProfile(updatedArtistProfile);

    if (fanPointsAwarded > 0) {
      updateUserPoints(fanUser.id, fanPointsAwarded);
    }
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

    if (artistProfile && artistProfile.links && artistProfile.links.length > 0) {
      return artistProfile.links.map(link => ({
        name: link.name,
        url: link.url,
        icon: getPlatformIcon(link.name),
        points: POINTS_FOR_LINK_CLICK, 
      }));
    }
    return defaultPlatforms;
  }, [artistProfile]);


  if (!isMounted || (!currentUser && !fanUser)) { // Adjusted loading condition
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="flex justify-center my-6">
            <TuneSparkLogo />
          </div>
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
            <Link href={currentUser?.role === 'artist' ? "/artist-admin" : "/login"} passHref>
              <Button variant="ghost" size="icon" aria-label="Account Settings">
                <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
              </Button>
            </Link>
          </div>
        </header>

        <ArtistInfo 
          artistName={displayedArtistName} 
          loggedInFanPoints={fanUser?.points}
          loggedInFanUsername={fanUser?.username}
          profilePictureUrl={displayedProfilePicture}
          followerCount={followerCount}
          isFollowing={isFollowing} // Will be false if fanUser is null
          onFollowToggle={handleFollowToggle} // Logic inside handles if fanUser is null
          isArtistProfileSetup={isArtistProfileSetup}
          isFanLoggedIn={!!fanUser}
        />

        <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />

        {artistPosts.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(post => (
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

        {fanUser && <Leaderboard fans={leaderboard} currentFanId={fanUser.id} /> }
        
        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {displayedArtistName} on TuneSpark. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}
