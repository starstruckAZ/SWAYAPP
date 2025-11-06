
"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Settings, Heart, MessageCircle, UserCircle, List, BarChart3, Users, Home, PlusSquare, Tag, Layers, Newspaper, Filter, ChevronsDown, Send, Check, Share2, LogOut, Search } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

import { SwayLogo } from "@/components/icons/SwayLogo";
import type { Post, AppUser, Fan as FanType, ArtistProfile, NewsItem, NewsCategory, Comment, PollOption } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { SearchArtists } from "@/components/SearchArtists";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/ThemeToggle"; // Added ThemeToggle import

const CURRENT_USER_KEY = "sway-currentUser";
const ALL_USERS_KEY = "sway-users";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile";

const MOCK_BASE_TIMESTAMP = new Date('2024-07-30T10:00:00Z').getTime();
const NEWS_ITEMS_PER_PAGE = 5;

const SWAY_ARTIST_ID = "sway_official_artist";
const SWAY_USERNAME = "SWAY Official";
const SWAY_PROFILE_PIC_DATA_URI = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCAxMDAgNTAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIGZpbGw9IiMyNjIyMjkiIC8+PHRleHQgeD0iNTAiIHk9IjMwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiNGOTczMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSJib2xkIj5TV0FZPC90ZXh0Pjwvc3ZnPg==";
const SWAY_BIO = "Welcome to SWAY! Follow us for platform updates, news, and tips on how to make the most of your experience.";


const initialMockPosts: Post[] = [
  {
    id: 'swaypost1',
    artistId: SWAY_ARTIST_ID,
    artistName: SWAY_USERNAME,
    artistProfilePictureUrl: SWAY_PROFILE_PIC_DATA_URI,
    message: '🎉 Welcome to Sway! Connect with your favorite artists, discover new music, and engage like never before. #WelcomeToSway #ArtistFanConnection',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 5,
    likes: ['fan1', 'fan2'],
    comments: [],
    hashtags: ["#WelcomeToSway", "#ArtistFanConnection", "#NewPlatform"],
    categories: ["Digital Art", "Music", "Other"],
    poll: {
      question: "What feature are you most excited about?",
      options: [
        { id: "swayopt1_1", text: "Exclusive Content", votes: ['fan1'] },
        { id: "swayopt1_2", text: "Artist Interactions", votes: ['fan2'] },
        { id: "swayopt1_3", text: "News Feed", votes: [] },
      ]
    }
  },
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
    poll: {
      question: "What city are you most excited for?",
      options: [
        { id: "opt1_1", text: "New York", votes: ['fan1'] },
        { id: "opt1_2", text: "Los Angeles", votes: ['fan2'] },
        { id: "opt1_3", text: "Chicago", votes: [] },
      ]
    }
  },
  {
    id: 'mockpost2',
    artistId: 'artistMock2',
    artistName: 'Synthwave Sonata',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png',
    message: 'Studio vibes today! Working on some new tracks. What kind of sounds are you hoping to hear on the next album? 🤔🎧 #StudioLife #NewMusic',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 3,
    likes: ['fan4', 'fan5'],
    comments: [],
    hashtags: ["#StudioLife", "#NewMusic", "#Synthwave"],
    categories: ["Music", "Digital Art"],
  },
  {
    id: 'swaypost2',
    artistId: SWAY_ARTIST_ID,
    artistName: SWAY_USERNAME,
    artistProfilePictureUrl: SWAY_PROFILE_PIC_DATA_URI,
    message: 'Did you know? You can earn points by interacting with posts, following artists, and subscribing! Check your profile for your point balance. #SwayPoints #FanEngagement',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 6,
    likes: ['fan3', 'fan4'],
    comments: [],
    hashtags: ["#SwayPoints", "#FanEngagement", "#GetInvolved"],
    categories: ["Other"],
  },
  {
    id: 'mockpost3',
    artistId: 'artistMock3',
    artistName: 'Acoustic Dreams',
    artistProfilePictureUrl: 'https://placehold.co/100x100.png',
    message: 'Just released a new acoustic cover on YouTube! Link in bio. Let me know what you think! ❤️ #AcousticCover #NewMusic',
    photoDataUrl: 'https://placehold.co/600x400.png',
    timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 24,
    likes: ['fan1', 'fan6', 'fan7', 'fan8'],
    comments: [
      { id: 'comment2', postId: 'mockpost3', fanId: 'fan6', fanName: 'GuitarFan', text: 'Beautiful cover!', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 5 },
      { id: 'comment3', postId: 'mockpost3', fanId: 'fan1', fanName: 'MusicLover101', text: 'So soothing!', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 30 }
    ],
    hashtags: ["#AcousticCover", "#NewMusic"],
    categories: ["Music", "Video"],
    poll: {
      question: "Which song should I cover next?",
      options: [
        { id: "opt3_1", text: "Wonderwall - Oasis", votes: ['fan1', 'fan6'] },
        { id: "opt3_2", text: "Hallelujah - Leonard Cohen", votes: ['fan7'] },
        { id: "opt3_3", text: "Yesterday - The Beatles", votes: [] },
        { id: "opt3_4", text: "Suggest in comments!", votes: ['fan8'] },
      ]
    }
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

const MOCK_FOLLOWED_ARTIST_IDS = ['artistMock1', 'artistMock3', SWAY_ARTIST_ID];

const mockNewsItems: NewsItem[] = [
  { id: 'news1', headline: 'Blockbuster Movie Sequel Announced for Next Summer', sourceName: 'Variety', sourceUrl: 'https://variety.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Film', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 5, description: 'The highly anticipated sequel to "Galactic Warriors" is set to start production soon.', dataAiHint: "movie film" },
  { id: 'news2', headline: 'Pop Sensation Drops Surprise Album, Tops Charts Instantly', sourceName: 'Billboard', sourceUrl: 'https://billboard.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Music', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 2, description: 'Aura\'s new album has dethroned all competition.', dataAiHint: "music pop" },
  { id: 'news3', headline: 'New Art Installation Transforms City Square', sourceName: 'Artnet News', sourceUrl: 'https://news.artnet.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Art', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 5, description: 'A breathtaking public art piece by visionary artist "Seraph" unveiled today.', dataAiHint: "art installation" },
  { id: 'news4', headline: 'Beloved Sitcom Renewed for Two More Seasons', sourceName: 'The Hollywood Reporter', sourceUrl: 'https://hollywoodreporter.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'TV', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 26, description: 'Fans of "Cubicle Life" can rejoice.', dataAiHint: "tv series" },
  { id: 'news5', headline: 'Indie Game "Pixel Odyssey" Becomes Viral Hit', sourceName: 'IGN', sourceUrl: 'https://ign.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Gaming', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 8, description: 'The charming retro-style RPG "Pixel Odyssey" captured hearts worldwide.', dataAiHint: "video game" },
  { id: 'news6', headline: 'Comedy Special "Laugh Riot" Breaks Streaming Records', sourceName: 'Vulture', sourceUrl: 'https://vulture.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Comedy', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 12, description: 'Sparky Jokeson\'s new special is the most-watched comedy event.', dataAiHint: "comedy standup" },
  { id: 'news7', headline: 'Music Festival Announces Star-Studded Lineup', sourceName: 'Rolling Stone', sourceUrl: 'https://rollingstone.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Music', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 15, description: 'The annual "Sound Wave" festival reveals its headliners for this year.', dataAiHint: "music festival" },
  { id: 'news8', headline: 'Celebrity Chef Opens New Restaurant in Downtown', sourceName: 'Eater', sourceUrl: 'https://eater.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Celebrity', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 18, description: 'Chef Antoine famed for his fusion cuisine expands his culinary empire.', dataAiHint: "celebrity food" },
  { id: 'news9', headline: 'Tech Giant Unveils Next-Gen VR Headset', sourceName: 'The Verge', sourceUrl: 'https://theverge.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Tech', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 20, description: 'The new "VirtuaView X" promises unparalleled immersion for gamers and professionals.', dataAiHint: "vr headset" },
  { id: 'news10', headline: 'Fashion Week Highlights Sustainable Designs', sourceName: 'Vogue Business', sourceUrl: 'https://voguebusiness.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Art', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 22, description: 'Designers focus on eco-friendly materials and ethical production in the latest collections.', dataAiHint: "fashion design" },
  { id: 'news11', headline: 'Documentary on Climate Change Wins Major Award', sourceName: 'IndieWire', sourceUrl: 'https://indiewire.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Film', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 24 * 2, description: '"The Last Glacier" has been recognized for its powerful message and stunning cinematography.', dataAiHint: "documentary film" },
  { id: 'news12', headline: 'New Photography Drone Hits the Market', sourceName: 'PetaPixel', sourceUrl: 'https://petapixel.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Photography', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 4, description: 'The "AeroShot Pro" drone boasts advanced camera features for photographers.', dataAiHint: "drone camera" },
  { id: 'news13', headline: 'Major Acquisition Shakes Up Media Business Landscape', sourceName: 'Deadline Hollywood', sourceUrl: 'https://deadline.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Business', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 7, description: 'Tech giant "Innovate Corp" acquires legacy media house "Global Pictures".', dataAiHint: "business finance" },
  { id: 'news14', headline: 'AI in Music Composition: The Next Frontier?', sourceName: 'Digital Music News', sourceUrl: 'https://digitalmusicnews.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Tech', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 10, description: 'Exploring how artificial intelligence is changing the way music is created.', dataAiHint: "ai music" },
  { id: 'news15', headline: 'Vintage Camera Market Sees Resurgence', sourceName: 'Fstoppers', sourceUrl: 'https://fstoppers.com', articleUrl: '#', thumbnailUrl: 'https://placehold.co/300x200.png', category: 'Photography', timestamp: MOCK_BASE_TIMESTAMP - 1000 * 60 * 60 * 13, description: 'Nostalgia and unique aesthetics drive demand for old film cameras.', dataAiHint: "vintage camera" },
];


const PostTimestampDisplay = ({ timestamp }: { timestamp: number }) => {
  const [timeAgo, setTimeAgo] = useState<string>('');

  useEffect(() => {
    setTimeAgo(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
  }, [timestamp]);

  if (!timeAgo) return null;

  return <p className="text-xs text-muted-foreground">{timeAgo}</p>;
};


function SwayFeedContent() {
  const router = useRouter();
  const searchParamsHook = useSearchParams(); // Renamed to avoid conflict
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  const [allUsers, setAllUsers] = useLocalStorage<AppUser[]>(ALL_USERS_KEY, []);
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("feed");

  const [allPosts, setAllPosts] = useState<Post[]>(initialMockPosts);
  const [commentInputs, setCommentInputs] = useState<{[postId: string]: string}>({});

  const [newsVisibleCount, setNewsVisibleCount] = useState(NEWS_ITEMS_PER_PAGE);
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<NewsCategory | "All">("All");
  
  const [activeHashtagFilter, setActiveHashtagFilter] = useState<string | null>(null);


  const loggedInArtistProfileForAvatarKey = useMemo(() =>
    currentUser && currentUser.role === 'artist' ? `${ARTIST_PROFILE_BASE_KEY}-${currentUser.id}` : 'sway-dummy-profile-key-mainfeedpage',
  [currentUser]);
  const [loggedInArtistProfileForAvatar, setLoggedInArtistProfileForAvatar] = useLocalStorage<ArtistProfile | null>(loggedInArtistProfileForAvatarKey, null);


  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !currentUser) {
      router.push('/login');
    }

    if (isMounted && typeof window !== 'undefined') {
      const swayProfileKey = `${ARTIST_PROFILE_BASE_KEY}-${SWAY_ARTIST_ID}`;
      const storedSwayProfile = localStorage.getItem(swayProfileKey);
      if (!storedSwayProfile) {
        const existingUsers = JSON.parse(localStorage.getItem(ALL_USERS_KEY) || "[]") as AppUser[];
        const swayArtistProfileData: ArtistProfile = {
          artistId: SWAY_ARTIST_ID,
          name: SWAY_USERNAME,
          bio: SWAY_BIO,
          profilePictureDataUrl: SWAY_PROFILE_PIC_DATA_URI,
          links: [],
          followers: existingUsers.filter(u => u.id !== SWAY_ARTIST_ID).map(u => u.id), 
          subscribers: [],
          thirdPartyPaymentLinks: [],
        };
        localStorage.setItem(swayProfileKey, JSON.stringify(swayArtistProfileData));
      }
    }

  }, [isMounted, currentUser, router]);

  useEffect(() => {
    const hashtagFromQuery = searchParamsHook.get("hashtag");
    if (hashtagFromQuery) {
      setActiveHashtagFilter(hashtagFromQuery);
      setActiveTab("feed"); // Switch to feed tab if hashtag is present
    } else {
      setActiveHashtagFilter(null);
    }
  }, [searchParamsHook]);

  const fanUser = useMemo(() => {
    if (currentUser && currentUser.role === 'fan') {
      return currentUser as FanType;
    }
    return null;
  }, [currentUser]);

  const settingsLinkPath = useMemo(() => currentUser?.role === 'artist' ? "/artist-admin" : "/login", [currentUser]);
  const loggedInUserProfileLink = useMemo(() => currentUser?.role === 'artist' ? `/artist/${currentUser.id}` : '/', [currentUser]);

  const sortedAllPosts = useMemo(() => {
      let postsToFilter = [...allPosts];
      if (activeHashtagFilter) {
        postsToFilter = postsToFilter.filter(post => 
            post.hashtags && post.hashtags.some(ht => ht.toLowerCase() === `#${activeHashtagFilter.toLowerCase()}`)
        );
      }
      return postsToFilter.sort((a,b) => b.timestamp - a.timestamp);
    },
  [allPosts, activeHashtagFilter]);

  const followedPosts = useMemo(() => {
    if (fanUser) {
      let postsToFilter = allPosts.filter(post => MOCK_FOLLOWED_ARTIST_IDS.includes(post.artistId));
      if (activeHashtagFilter) {
         postsToFilter = postsToFilter.filter(post => 
            post.hashtags && post.hashtags.some(ht => ht.toLowerCase() === `#${activeHashtagFilter.toLowerCase()}`)
        );
      }
      return postsToFilter.sort((a,b) => b.timestamp - a.timestamp);
    }
    return [];
  }, [fanUser, allPosts, activeHashtagFilter]);

  const handleHashtagClick = (hashtag: string) => {
    const cleanedHashtag = hashtag.startsWith("#") ? hashtag.substring(1) : hashtag;
    setActiveHashtagFilter(cleanedHashtag);
    setActiveTab("feed");
    router.push(`/?hashtag=${cleanedHashtag}`, { scroll: false });
  };

  const clearHashtagFilter = () => {
    setActiveHashtagFilter(null);
    router.push(`/`, { scroll: false });
  };

  const newsCategories = useMemo(() => {
    const allCategoriesSet = new Set(mockNewsItems.map(item => item.category));
    const allCategoriesArray: NewsCategory[] = Array.from(allCategoriesSet) as NewsCategory[];
    return ["All", ...allCategoriesArray.sort()];
  }, []);

  const filteredNewsItems = useMemo(() => {
    const sorted = [...mockNewsItems].sort((a,b) => b.timestamp - a.timestamp);
    if (selectedNewsCategory === "All") {
      return sorted;
    }
    return sorted.filter(item => item.category === selectedNewsCategory);
  }, [selectedNewsCategory]);

  const displayedNewsItems = useMemo(() => {
    return filteredNewsItems.slice(0, newsVisibleCount);
  }, [filteredNewsItems, newsVisibleCount]);

  const handleLoadMoreNews = () => {
    setNewsVisibleCount(prevCount => prevCount + NEWS_ITEMS_PER_PAGE);
  };

  useEffect(() => {
    setNewsVisibleCount(NEWS_ITEMS_PER_PAGE);
  }, [selectedNewsCategory]);

  const handleCommentInputChange = (postId: string, text: string) => {
    setCommentInputs(prev => ({ ...prev, [postId]: text }));
  };

  const handlePostComment = (postId: string) => {
    if (!fanUser) {
      toast({ title: "Login Required", description: "Please login as a fan to comment.", variant: "destructive" });
      return;
    }
    const commentText = commentInputs[postId]?.trim();
    if (!commentText) {
      toast({ title: "Empty Comment", description: "Cannot post an empty comment.", variant: "destructive" });
      return;
    }

    const newComment: Comment = {
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(2,9)}`,
      postId: postId,
      fanId: fanUser.id,
      fanName: fanUser.username,
      text: commentText,
      timestamp: Date.now(),
    };

    setAllPosts(prevPosts =>
      prevPosts.map(p =>
        p.id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p
      )
    );

    handleCommentInputChange(postId, "");

    const pointsForCommenting = 5;
    const updatedAllUsers = allUsers.map(u =>
      u.id === fanUser.id && u.role === 'fan' ? { ...u, points: ((u as FanType).points || 0) + pointsForCommenting } : u
    );
    setAllUsers(updatedAllUsers);

    if (currentUser && currentUser.id === fanUser.id && currentUser.role === 'fan') {
      setCurrentUser(prev => prev ? ({...prev, points: (((prev as FanType).points || 0) + pointsForCommenting) }) as AppUser : null);
    }

    toast({ title: "Comment Posted!", description: `You earned ${pointsForCommenting} points.` });
  };

  const handlePollVote = (postId: string, optionId: string) => {
    if (!fanUser) {
      toast({ title: "Login Required", description: "Please login as a fan to vote.", variant: "destructive" });
      return;
    }

    setAllPosts(prevPosts =>
      prevPosts.map(p => {
        if (p.id === postId && p.poll) {
          const hasVoted = p.poll.options.some(opt => opt.votes.includes(fanUser.id));
          if (hasVoted) {
            toast({ title: "Already Voted", description: "You have already voted in this poll.", variant: "default" });
            return p;
          }

          const updatedOptions = p.poll.options.map(opt =>
            opt.id === optionId
              ? { ...opt, votes: [...opt.votes, fanUser.id] }
              : opt
          );

          const pointsForVoting = 3;
          const updatedAllUsers = allUsers.map(u =>
            u.id === fanUser.id && u.role === 'fan' ? { ...u, points: ((u as FanType).points || 0) + pointsForVoting } : u
          );
          setAllUsers(updatedAllUsers);

          if (currentUser && currentUser.id === fanUser.id && currentUser.role === 'fan') {
            setCurrentUser(prev => prev ? ({...prev, points: (((prev as FanType).points || 0) + pointsForVoting) }) as AppUser : null);
          }
          toast({ title: "Vote Cast!", description: `You earned ${pointsForVoting} points for voting.` });

          return { ...p, poll: { ...p.poll, options: updatedOptions } };
        }
        return p;
      })
    );
  };

  const handleShare = async (post: Post) => {
    const shareTitle = `Post by ${post.artistName} on Sway`;
    const shareText = post.message;
    const shareUrl = `${window.origin}/artist/${post.artistId}#post-${post.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        toast({ title: "Content shared!" });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          toast({ title: "Error sharing", description: (error as Error).message, variant: "destructive" });
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast({ title: "Link copied to clipboard!", description: "Native sharing not available." });
      } catch (err) {
        toast({ title: "Failed to copy link", variant: "destructive" });
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    router.push('/login');
  };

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

  const renderPostCard = (post: Post) => {
    const fanHasVotedInPoll = fanUser && post.poll ? post.poll.options.some(opt => opt.votes.includes(fanUser.id)) : false;
    const totalPollVotes = post.poll ? post.poll.options.reduce((sum, opt) => sum + opt.votes.length, 0) : 0;

    return (
      <Card key={post.id} className="w-full shadow-lg overflow-hidden" id={`post-${post.id}`}>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 border">
              <AvatarImage src={post.artistProfilePictureUrl} alt={post.artistName} data-ai-hint="artist profile"/>
              <AvatarFallback>
                {post.artistName?.substring(0,1).toUpperCase() || <UserCircle size={20}/>}
              </AvatarFallback>
            </Avatar>
            <div>
              <Link href={`/artist/${post.artistId}`} passHref>
                <span className="font-semibold text-foreground hover:underline cursor-pointer">{post.artistName}</span>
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

          {post.poll && (
            <div className="my-4 p-4 border rounded-md bg-muted/30">
              <h4 className="font-semibold text-foreground mb-3">{post.poll.question}</h4>
              <div className="space-y-2">
                {post.poll.options.map(option => {
                  const percentage = totalPollVotes > 0 ? (option.votes.length / totalPollVotes) * 100 : 0;
                  const fanVotedForThisOption = fanUser && option.votes.includes(fanUser.id);

                  return (
                    <div key={option.id}>
                      {!fanHasVotedInPoll && fanUser ? (
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left h-auto py-2"
                          onClick={() => handlePollVote(post.id, option.id)}
                        >
                          {option.text}
                        </Button>
                      ) : (
                        <div className="p-2 rounded-md border bg-background/70">
                          <div className="flex justify-between items-center text-sm mb-1">
                            <span className={`flex items-center ${fanVotedForThisOption ? 'font-bold text-primary' : 'text-foreground/90'}`}>
                              {option.text}
                              {fanVotedForThisOption && <Check className="w-4 h-4 ml-2 text-primary"/>}
                            </span>
                            <span className="text-muted-foreground">{percentage.toFixed(0)}% ({option.votes.length})</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
               {!fanUser && <p className="text-xs text-muted-foreground mt-2">Login as a fan to vote.</p>}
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
                     <Badge 
                        key={tag} 
                        variant="outline" 
                        className="text-xs cursor-pointer hover:bg-accent/50"
                        onClick={() => handleHashtagClick(tag)}
                    >
                        {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-0 flex flex-col items-start text-muted-foreground">
            <div className="flex justify-between items-center w-full mb-3">
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-red-500">
                    <Heart className="w-5 h-5 group-hover:fill-red-500" /> <span>{post.likes.length}</span>
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center space-x-1 group hover:text-blue-500">
                    <MessageCircle className="w-5 h-5 group-hover:fill-blue-500" /> <span>{(post.comments || []).length}</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleShare(post)} className="flex items-center space-x-1 group hover:text-green-500">
                    <Share2 className="w-5 h-5" /> <span>Share</span>
                </Button>
              </div>
            </div>

            <div className="w-full space-y-3 mt-2">
              {(post.comments || []).sort((a,b) => a.timestamp - b.timestamp).map(comment => (
                <div key={comment.id} className="text-sm p-2 rounded-md bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground/90">{comment.fanName}</span>
                    <PostTimestampDisplay timestamp={comment.timestamp} />
                  </div>
                  <p className="text-foreground/80 whitespace-pre-wrap">{comment.text}</p>
                </div>
              ))}
              {(post.comments || []).length === 0 && <p className="text-xs text-muted-foreground">No comments yet.</p>}
            </div>

            {fanUser && (
              <div className="w-full flex items-center space-x-2 mt-3 pt-3 border-t border-border">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={undefined} alt={fanUser.username} data-ai-hint="user profile"/>
                  <AvatarFallback className="text-xs">
                      {fanUser.username?.substring(0,1).toUpperCase() || <UserCircle size={14}/>}
                  </AvatarFallback>
                </Avatar>
                <Input
                  placeholder="Add a comment..."
                  value={commentInputs[post.id] || ""}
                  onChange={(e) => handleCommentInputChange(post.id, e.target.value)}
                  className="flex-grow h-9 text-sm"
                />
                <Button size="sm" onClick={() => handlePostComment(post.id)} disabled={!commentInputs[post.id]?.trim()}>
                  <Send className="w-4 h-4"/>
                </Button>
              </div>
            )}
        </CardFooter>
      </Card>
    );
  }

  const renderNewsItemCard = (item: NewsItem) => (
    <Card key={item.id} className="w-full shadow-lg overflow-hidden flex flex-col sm:flex-row">
      <div className="sm:w-1/3 w-full h-48 sm:h-auto relative overflow-hidden rounded-t-lg sm:rounded-l-lg sm:rounded-t-none">
        <Image
          src={item.thumbnailUrl}
          alt={`Thumbnail for ${item.headline}`}
          fill
          className="object-cover"
          data-ai-hint={item.dataAiHint || `${item.category.toLowerCase()} news`}
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 33vw, 200px"
        />
      </div>
      <div className="sm:w-2/3 w-full p-4 flex flex-col justify-between">
        <div>
          <Badge variant="outline" className="mb-2 text-xs">{item.category}</Badge>
          <CardTitle className="text-lg mb-1 leading-tight">
            <a href={item.articleUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">
              {item.headline}
            </a>
          </CardTitle>
          {item.description && <p className="text-xs text-muted-foreground mb-2">{item.description}</p>}
        </div>
        <div className="flex justify-between items-center text-xs text-muted-foreground mt-2">
          <span>Source: {item.sourceName}</span>
          <PostTimestampDisplay timestamp={item.timestamp} />
        </div>
      </div>
    </Card>
  );


  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <header className="flex items-center justify-between py-6 gap-4">
          <div>
            <Link href="/">
                <SwayLogo />
            </Link>
          </div>
          <div className="flex-grow flex justify-center max-w-xs sm:max-w-sm md:max-w-md">
            <SearchArtists />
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
                    src={currentUser.role === 'artist' ? loggedInArtistProfileForAvatar?.profilePictureDataUrl : undefined}
                    alt={currentUser.username}
                    data-ai-hint="user profile"
                  />
                  <AvatarFallback className="text-sm">
                    {currentUser.username?.substring(0,1).toUpperCase() || <UserCircle size={18}/>}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </Link>
            { currentUser && 
                <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout">
                    <LogOut className="w-6 h-6 text-muted-foreground hover:text-primary" />
                </Button>
            }
            <ThemeToggle /> 
            <Link href={settingsLinkPath} passHref>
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

        {activeHashtagFilter && (
          <div className="flex items-center justify-center gap-2 p-2 mb-4 rounded-md border border-primary/50 bg-primary/10">
            <p className="text-sm text-primary">
              Showing posts tagged: <span className="font-semibold">#{activeHashtagFilter}</span>
            </p>
            <Button variant="ghost" size="sm" onClick={clearHashtagFilter} className="text-primary hover:text-primary/80 h-auto p-1">
              Clear Filter
            </Button>
          </div>
        )}


        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="feed" className="py-3 text-sm md:text-base">
              <List className="mr-1 md:mr-2 h-4 w-4 md:h-auto md:w-auto" /> Feed
            </TabsTrigger>
            <TabsTrigger value="news" className="py-3 text-sm md:text-base">
              <Newspaper className="mr-1 md:mr-2 h-4 w-4 md:h-auto md:w-auto" /> News
            </TabsTrigger>
            <TabsTrigger value="updates" className="py-3 text-sm md:text-base">
              <Users className="mr-1 md:mr-2 h-4 w-4 md:h-auto md:w-auto" /> Following
            </TabsTrigger>
            <TabsTrigger value="chart" className="py-3 text-sm md:text-base">
              <BarChart3 className="mr-1 md:mr-2 h-4 w-4 md:h-auto md:w-auto" /> Chart
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            {!activeHashtagFilter && (
                <h1 className="text-3xl font-bold tracking-tight text-center text-primary">
                Artist Updates
                </h1>
            )}
            {sortedAllPosts.length > 0 ? (
              sortedAllPosts.map(renderPostCard)
            ) : (
              <p className="text-center text-muted-foreground py-10">
                {activeHashtagFilter ? `No posts found for #${activeHashtagFilter}.` : "No posts yet. Stay tuned!"}
                </p>
            )}
          </TabsContent>

          <TabsContent value="news" className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
              <h1 className="text-3xl font-bold tracking-tight text-center sm:text-left text-primary">
                Latest News
              </h1>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-5 h-5 text-muted-foreground"/>
                <Select value={selectedNewsCategory} onValueChange={(value) => setSelectedNewsCategory(value as NewsCategory | "All")}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-card">
                    <SelectValue placeholder="Filter by category..." />
                  </SelectTrigger>
                  <SelectContent>
                    {newsCategories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {displayedNewsItems.length > 0 ? (
              displayedNewsItems.map(renderNewsItemCard)
            ) : (
              <p className="text-center text-muted-foreground py-10">No news items match your filter.</p>
            )}
            {filteredNewsItems.length > newsVisibleCount && (
              <Button onClick={handleLoadMoreNews} variant="outline" className="w-full py-3">
                <ChevronsDown className="mr-2 h-5 w-5" /> Load More News
              </Button>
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
               <p className="text-center text-muted-foreground py-10">
                {activeHashtagFilter ? `No posts found for #${activeHashtagFilter} from artists you follow.` : "You're not following any artists yet, or they haven't posted. Explore the main feed!"}
                </p>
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

export default function SwayFeedPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <div className="flex justify-center my-6">
            <SwayLogo />
          </div>
          <p className="text-center text-xl mt-4">Loading Sway...</p>
          <div className="animate-pulse bg-card p-6 rounded-lg h-60 w-full mt-8"></div>
        </div>
      </div>
    }>
      <SwayFeedContent />
    </Suspense>
  );
}
