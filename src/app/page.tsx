
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Settings, Heart, MessageCircle, UserCircle } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { TuneSparkLogo } from "@/components/icons/TuneSparkLogo";
import type { Post, AppUser, Fan as FanType, UserAccount } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const CURRENT_USER_KEY = "tunespark-currentUser";

// Mock Posts Data - Now includes artistId
const mockPosts: Post[] = [
  {
    id: 'mockpost1',
    artistId: 'artistMock1', // Added
    artistName: 'The Groovy Group',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png?text=GG',
    message: 'Excited to announce our new tour dates! Coming to a city near you. Check our website for details. 🎶🎸 #NewTour #LiveMusic',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).getTime(), // 30 minutes ago
    likes: ['fan1', 'fan2', 'fan3'],
    comments: [
      { id: 'comment1', postId: 'mockpost1', fanId: 'fan1', fanName: 'MusicLover101', text: 'Can\'t wait! 🎉', timestamp: Date.now() - 1000 * 60 * 10 }
    ],
  },
  {
    id: 'mockpost2',
    artistId: 'artistMock2', // Added
    artistName: 'Synthwave Sonata',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png?text=SS',
    message: 'Studio vibes today! Working on some new tracks. What kind of sounds are you hoping to hear on the next album? 🤔🎧',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).getTime(), // 3 hours ago
    likes: ['fan4', 'fan5'],
    comments: [],
  },
  {
    id: 'mockpost3',
    artistId: 'artistMock3', // Added
    artistName: 'Acoustic Dreams',
    // No artist profile pic
    message: 'Just released a new acoustic cover on YouTube! Link in bio. Let me know what you think! ❤️',
    // No post photo
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).getTime(), // 1 day ago
    likes: ['fan1', 'fan6', 'fan7', 'fan8'],
    comments: [
      { id: 'comment2', postId: 'mockpost3', fanId: 'fan6', fanName: 'GuitarFan', text: 'Beautiful cover!', timestamp: Date.now() - 1000 * 60 * 60 * 5 },
      { id: 'comment3', postId: 'mockpost3', fanId: 'fan1', fanName: 'MusicLover101', text: 'So soothing!', timestamp: Date.now() - 1000 * 60 * 30 }
    ],
  },
  {
    id: 'mockpost4',
    artistId: 'artistMock1', // Same artist as post 1
    artistName: 'The Groovy Group',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png?text=GG',
    message: 'Throwback to our first ever gig! Look how young we were. Time flies! 😅 #TBT #BandMemories',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).getTime(), // 3 days ago
    likes: ['fan2', 'fan9'],
    comments: [],
  },
];


export default function TuneSparkFeedPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fanUser = useMemo(() => {
    if (currentUser && currentUser.role === 'fan') {
      return currentUser as FanType;
    }
    return null;
  }, [currentUser]);

  useEffect(() => {
    if (isMounted && !currentUser) {
      router.push('/login');
    }
  }, [isMounted, currentUser, router]);

  if (!isMounted || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="flex justify-center my-6">
            <TuneSparkLogo />
          </div>
          <p className="text-center text-xl mt-4">Loading TuneSpark feed...</p>
          <div className="animate-pulse bg-card p-6 rounded-lg h-60 w-full mt-8"></div> 
        </div>
      </div>
    );
  }
  
  const settingsLink = currentUser?.role === 'artist' ? "/artist-admin" : "/login";


  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center py-6 relative">
          <div className="flex justify-center">
            <TuneSparkLogo />
          </div>
          <div className="absolute top-4 right-0">
            <Link href={settingsLink} passHref>
              <Button variant="ghost" size="icon" aria-label="Account Settings or Admin Panel">
                <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
              </Button>
            </Link>
          </div>
          {fanUser && (
            <p className="text-md text-muted-foreground mt-2">
              Welcome, <span className="font-semibold text-primary">{fanUser.username}</span>!
            </p>
          )}
           {currentUser?.role === 'artist' && (
            <p className="text-md text-muted-foreground mt-2">
              Viewing as <span className="font-semibold text-primary">{currentUser.username}</span> (Artist)
            </p>
          )}
        </header>

        <h1 className="text-3xl font-bold tracking-tight text-center text-primary mb-6">
          Artist Updates
        </h1>

        {mockPosts.sort((a,b) => b.timestamp - a.timestamp).map(post => (
          <Card key={post.id} className="w-full shadow-lg overflow-hidden">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10 border">
                  <AvatarImage src={post.artistProfilePictureUrl} alt={post.artistName} data-ai-hint="artist profile"/>
                  <AvatarFallback>
                    {post.artistName?.substring(0,1).toUpperCase() || <UserCircle size={20}/>}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Link href={`/artist/${post.artistId}`}>
                    <p className="font-semibold text-foreground hover:underline cursor-pointer">{post.artistName}</p>
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-foreground whitespace-pre-wrap mb-3">{post.message}</p>
              {post.photoDataUrl && (
                <div className="my-3 rounded-lg overflow-hidden border aspect-video relative">
                  <Image 
                    src={post.photoDataUrl} 
                    alt={`Post image by ${post.artistName}`} 
                    fill 
                    className="object-cover" 
                    data-ai-hint="post image content social"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                  />
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-0 flex justify-between items-center text-muted-foreground">
               <div className="flex items-center space-x-4">
                  <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-red-500">
                      <Heart className="w-5 h-5 group-hover:fill-red-500" /> <span>{post.likes.length}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-blue-500">
                      <MessageCircle className="w-5 h-5 group-hover:fill-blue-500" /> <span>{post.comments.length}</span>
                  </Button>
               </div>
               {/* Future: Add comment input or view all comments link here */}
            </CardFooter>
          </Card>
        ))}
        
        {mockPosts.length === 0 && (
          <p className="text-center text-muted-foreground py-10">No posts yet. Stay tuned!</p>
        )}

        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} TuneSpark. Spark your connection.</p>
        </footer>
      </div>
    </main>
  );
}
    

    