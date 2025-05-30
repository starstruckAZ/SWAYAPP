
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Settings, Heart, MessageCircle, UserCircle, List, BarChart3, Users, Home, PlusSquare, Tag, Layers } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

import { SwayLogo } from "@/components/icons/SwayLogo";
import type { Post, AppUser, Fan as FanType, ArtistProfile, ArtCategory } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const CURRENT_USER_KEY = "sway-currentUser";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile"; 

const MOCK_BASE_TIMESTAMP = new Date('2024-07-29T12:00:00Z').getTime();

const mockPosts: Post[] = [
  {
    id: 'mockpost1',
    artistId: 'artistMock1',
    artistName: 'The Groovy Group',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png',
    message: 'Excited to announce our new tour dates! Coming to a city near you. Check our website for details. 🎶🎸 #NewTour #LiveMusic',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 30, 
    likes: ['fan1', 'fan2', 'fan3'],
    comments: [
      { id: 'comment1', postId: 'mockpost1', fanId: 'fan1', fanName: 'MusicLover101', text: 'Can\'t wait! 🎉', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 10 }
    ],
    hashtags: ["#NewTour", "#LiveMusic", "#Groovy"],
    categories: ["Music", "Performance Art"],
  },
  {
    id: 'mockpost2',
    artistId: 'artistMock2',
    artistName: 'Synthwave Sonata',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png',
    message: 'Studio vibes today! Working on some new tracks. What kind of sounds are you hoping to hear on the next album? 🤔🎧',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 3, 
    likes: ['fan4', 'fan5'],
    comments: [],
    hashtags: ["#StudioLife", "#NewMusic", "#Synthwave"],
    categories: ["Music", "Digital Art"],
  },
  {
    id: 'mockpost3',
    artistId: 'artistMock3',
    artistName: 'Acoustic Dreams',
    message: 'Just released a new acoustic cover on YouTube! Link in bio. Let me know what you think! ❤️',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 24, 
    likes: ['fan1', 'fan6', 'fan7', 'fan8'],
    comments: [
      { id: 'comment2', postId: 'mockpost3', fanId: 'fan6', fanName: 'GuitarFan', text: 'Beautiful cover!', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 5 },
      { id: 'comment3', postId: 'mockpost3', fanId: 'fan1', fanName: 'MusicLover101', text: 'So soothing!', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 30 }
    ],
    hashtags: ["#AcousticCover", "#YouTubeMusic"],
    categories: ["Music", "Video"],
  },
  {
    id: 'mockpost4',
    artistId: 'artistMock1',
    artistName: 'The Groovy Group',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png',
    message: 'Throwback to our first ever gig! Look how young we were. Time flies! 😅 #TBT #BandMemories',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 24 * 3, 
    likes: ['fan2', 'fan9'],
    comments: [],
    hashtags: ["#TBT", "#BandMemories"],
    categories: ["Music", "Photography"],
  },
];

// For "Following" tab simulation
const MOCK_FOLLOWED_ARTIST_IDS = ['artistMock1', 'artistMock3'];


const PostTimestampDisplay = ({ timestamp }: { timestamp: number }) => {
  const [timeAgo, setTimeAgo] = useState<string>('');

  useEffect(() => {
    setTimeAgo(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
  }, [timestamp]);

  if (!timeAgo) return null; 

  return <p className="text-xs text-muted-foreground">{timeAgo}</p>;
};


export default function SwayFeedPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  
  const loggedInArtistProfileKey = useMemo(() => 
    currentUser && currentUser.role === 'artist' ? `${ARTIST_PROFILE_BASE_KEY}-${currentUser.id}` : 'sway-dummy-profile-key-mainfeed',
  [currentUser]);
  const [loggedInArtistProfile, setLoggedInArtistProfile] = useLocalStorage<ArtistProfile | null>(loggedInArtistProfileKey, null);

  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("feed");
  
  const settingsLink = currentUser?.role === 'artist' ? "/artist-admin" : "/login";
  const loggedInUserProfileLink = currentUser?.role === 'artist' ? `/artist/${currentUser.id}` : '/';

  const sortedMockPosts = useMemo(() => {
      return [...mockPosts].sort((a,b) => b.timestamp - a.timestamp)
    }, 
  []); 
  
  const fanUser = useMemo(() => {
    if (currentUser && currentUser.role === 'fan') {
      return currentUser as FanType;
    }
    return null;
  }, [currentUser]);
  
  const followedPosts = useMemo(() => {
    if (fanUser) { 
      // In a real app, we'd fetch the user's actual followed artists
      // For now, we use a mock list of IDs
      return sortedMockPosts.filter(post => MOCK_FOLLOWED_ARTIST_IDS.includes(post.artistId));
    }
    return [];
  }, [fanUser, sortedMockPosts]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
            <SwayLogo />
          </div>
          <p className="text-center text-xl mt-4">Loading Sway...</p>
          <div className="animate-pulse bg-card p-6 rounded-lg h-60 w-full mt-8"></div> 
        </div>
      </div>
    );
  }
  
  const renderPostCard = (post: Post) => (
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
            <PostTimestampDisplay timestamp={post.timestamp} />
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
              data-ai-hint="post image social"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
            />
          </div>
        )}
        {((post.categories && post.categories.length > 0) || (post.hashtags && post.hashtags.length > 0)) && (
          <div className="my-3 space-y-2">
            {post.categories && post.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <Layers className="w-4 h-4 text-muted-foreground" />
                {post.categories.map(category => (
                  <Badge key={category} variant="secondary" className="text-xs">{category}</Badge>
                ))}
              </div>
            )}
            {post.hashtags && post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center">
                <Tag className="w-4 h-4 text-muted-foreground" />
                {post.hashtags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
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
      </CardFooter>
    </Card>
  );


  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <header className="flex items-center justify-between py-6">
          <div className="flex-1">
            <Link href="/">
                <SwayLogo />
            </Link>
          </div>
          
          <div className="flex items-center space-x-2">
            <Link href="/" passHref>
                <Button variant="ghost" size="icon" aria-label="Home">
                    <Home className="w-6 h-6 text-muted-foreground hover:text-primary" />
                </Button>
            </Link>
            {currentUser.role === 'artist' && (
                <Link href="/artist-admin" passHref>
                    <Button variant="ghost" size="icon" aria-label="New Post">
                        <PlusSquare className="w-6 h-6 text-muted-foreground hover:text-primary" />
                    </Button>
                </Link>
            )}
            <Link href={loggedInUserProfileLink} passHref>
              <Button variant="ghost" size="icon" aria-label="My Profile">
                <Avatar className="w-8 h-8 border border-primary/50">
                  <AvatarImage 
                    src={currentUser.role === 'artist' ? loggedInArtistProfile?.profilePictureDataUrl : undefined} 
                    alt={currentUser.username}
                    data-ai-hint="user profile"
                  />
                  <AvatarFallback className="text-sm">
                    {currentUser.username?.substring(0,1).toUpperCase() || <UserCircle size={18}/>}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </Link>
            <Link href={settingsLink} passHref>
              <Button variant="ghost" size="icon" aria-label="Account Settings or Admin Panel">
                <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
              </Button>
            </Link>
          </div>
        </header>

        {fanUser && (
          <p className="text-md text-center text-muted-foreground -mt-4 mb-2">
            Welcome, <span className="font-semibold text-primary">{fanUser.username}</span>!
          </p>
        )}
        {currentUser?.role === 'artist' && (
          <p className="text-md text-center text-muted-foreground -mt-4 mb-2">
            Viewing as <span className="font-semibold text-primary">{currentUser.username}</span> (Artist)
          </p>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="feed" className="py-3 text-base">
              <List className="mr-2" /> Feed
            </TabsTrigger>
            <TabsTrigger value="updates" className="py-3 text-base">
              <Users className="mr-2" /> Following
            </TabsTrigger>
            <TabsTrigger value="chart" className="py-3 text-base">
              <BarChart3 className="mr-2" /> Chart
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="feed" className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-center text-primary">
              Artist Updates
            </h1>
            {sortedMockPosts.length > 0 ? (
              sortedMockPosts.map(renderPostCard)
            ) : (
              <p className="text-center text-muted-foreground py-10">No posts yet. Stay tuned!</p>
            )}
          </TabsContent>

          <TabsContent value="updates" className="space-y-6">
             <h1 className="text-3xl font-bold tracking-tight text-center text-primary">
              Following
            </h1>
            {!fanUser && (
              <p className="text-center text-muted-foreground py-10">Login as a fan to see updates from artists you follow.</p>
            )}
            {fanUser && followedPosts.length > 0 && (
              followedPosts.map(renderPostCard)
            )}
            {fanUser && followedPosts.length === 0 && (
               <p className="text-center text-muted-foreground py-10">You're not following any artists yet, or they haven't posted. Explore the main feed!</p>
            )}
          </TabsContent>

          <TabsContent value="chart">
            <h1 className="text-3xl font-bold tracking-tight text-center text-primary">
              Charts
            </h1>
            <Card className="mt-6">
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground py-10">
                  Fan charts and leaderboards are coming soon!
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sway. Connect with artists.</p>
        </footer>
      </div>
    </main>
  );
}

