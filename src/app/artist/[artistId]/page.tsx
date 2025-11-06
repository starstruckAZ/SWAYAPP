
"use client";

import React, { useState, useEffect, useMemo, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { Settings, Heart, MessageCircle, UserCircle, ExternalLink, Music, Home, PlusSquare, Tag, Layers, DollarSign, CreditCard, CheckCircle, Send, Check, Share2, LogOut, Users, Star } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

import { SwayLogo } from "@/components/icons/SwayLogo";
import type { Post, AppUser, Fan as FanType, ArtistProfile, StreamingPlatform as StreamingPlatformType, UserAccount, ArtCategory, ThirdPartyPaymentLink, Comment, PollOption } from "@/lib/types";
import useLocalStorage from "@/hooks/use-local-storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardFooter, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArtistInfo } from "@/components/fanlink/ArtistInfo";
import { StreamingLinks } from "@/components/fanlink/StreamingLinks";
import { Leaderboard } from "@/components/fanlink/Leaderboard";
import { SpotifyIcon } from '@/components/icons/SpotifyIcon';
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { SearchArtists } from "@/components/SearchArtists";
import { ThemeToggle } from "@/components/ThemeToggle"; // Added ThemeToggle import

const CURRENT_USER_KEY = "sway-currentUser";
const ALL_USERS_KEY = "sway-users";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile";
const ARTIST_POSTS_BASE_KEY = "sway-artistPosts";

const getPlatformIcon = (platformName: string): ReactNode => {
  const name = platformName.toLowerCase();
  if (name.includes("spotify")) return <SpotifyIcon className="w-6 h-6" />;
  if (name.includes("apple") || name.includes("itunes")) return <Music className="w-6 h-6" />;
  if (name.includes("youtube")) return <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M10,15L15.19,12L10,9V15M21.56,7.17C21.69,7.64 21.78,8.27 21.84,9.07C21.91,9.87 21.94,10.56 21.94,11.16L22,12C22,14.19 21.84,15.8 21.56,16.83C21.31,17.73 20.73,18.31 19.83,18.56C19.36,18.69 18.73,18.78 17.93,18.84C17.13,18.91 16.44,18.94 15.84,18.94L12,19C7.81,19 6.2,18.84 5.17,18.56C4.27,18.31 3.69,17.73 3.44,16.83C3.31,16.36 3.22,15.73 3.16,14.93C3.09,14.13 3.06,13.44 3.06,12.84L3,12C3,9.81 3.16,8.2 3.44,7.17C3.69,6.27 4.27,5.69 5.17,5.44C5.64,5.31 6.27,5.22 7.07,5.16C7.87,5.09 8.56,5.06 9.16,5.06L12,5C16.19,5 17.8,5.16 18.83,5.44C19.73,5.69 20.31,6.27 20.56,7.17Z"></path></svg>;
  return <ExternalLink className="w-6 h-6" />;
};

const PostTimestampDisplay = ({ timestamp }: { timestamp: number }) => {
  const [timeAgo, setTimeAgo] = useState<string>('');

  useEffect(() => {
    setTimeAgo(formatDistanceToNow(new Date(timestamp), { addSuffix: true }));
  }, [timestamp]);

  if (!timeAgo) return null;

  return <p className="text-xs text-muted-foreground">{timeAgo}</p>;
};


export default function ArtistProfilePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const artistId = params.artistId as string;

  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  const [allUsers, setAllUsers] = useLocalStorage<AppUser[]>(ALL_USERS_KEY, []);

  const artistProfileKey = useMemo(() => artistId ? `${ARTIST_PROFILE_BASE_KEY}-${artistId}` : null, [artistId]);
  const artistPostsKey = useMemo(() => artistId ? `${ARTIST_POSTS_BASE_KEY}-${artistId}` : null, [artistId]);

  const loggedInArtistProfileForAvatarKey = useMemo(() =>
    currentUser && currentUser.role === 'artist' ? `${ARTIST_PROFILE_BASE_KEY}-${currentUser.id}` : 'sway-dummy-profile-key-artistpage',
  [currentUser]);
  const [loggedInArtistProfileForAvatar, setLoggedInArtistProfileForAvatar] = useLocalStorage<ArtistProfile | null>(loggedInArtistProfileForAvatarKey, null);


  const [artistProfile, setArtistProfile] = useLocalStorage<ArtistProfile | null>(artistProfileKey || "sway-dummy-profile", null);
  const [artistPosts, setArtistPosts] = useLocalStorage<Post[]>(artistPostsKey || "sway-dummy-posts", []);

  const [commentInputs, setCommentInputs] = useState<{[postId: string]: string}>({});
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

  const isFollowing = useMemo(() => {
    if (!fanUser || !artistProfile || !artistProfile.followers) return false;
    return artistProfile.followers.includes(fanUser.id);
  }, [fanUser, artistProfile]);

  const followerCount = useMemo(() => {
    return artistProfile?.followers?.length || 0;
  }, [artistProfile]);

  const isSubscribed = useMemo(() => {
    if (!fanUser || !artistProfile || !fanUser.subscriptions) return false;
    return fanUser.subscriptions.some(sub => sub.artistId === artistProfile.artistId);
  }, [fanUser, artistProfile]);

  const handleFollowToggle = () => {
    if (!fanUser) {
      toast({ title: "Login Required", description: "Please login as a fan to follow artists.", variant: "destructive" });
      return;
    }
    if (!artistProfile || !artistProfileKey) return;

    const fanId = fanUser.id;
    let updatedFollowers = [...(artistProfile.followers || [])];
    let fanPointsUpdate = 0;

    if (updatedFollowers.includes(fanId)) {
      updatedFollowers = updatedFollowers.filter(id => id !== fanId);
      toast({ title: "Unfollowed", description: `You are no longer following ${artistProfile.name}.` });
    } else {
      updatedFollowers.push(fanId);
      fanPointsUpdate = 15;
      toast({ title: "Followed!", description: `You are now following ${artistProfile.name}. You earned ${fanPointsUpdate} points!` });
    }

    setArtistProfile({ ...artistProfile, followers: updatedFollowers });

    if (fanPointsUpdate > 0) {
      const updatedAllUsers = allUsers.map(u =>
        u.id === fanId && u.role === 'fan' ? { ...u, points: ((u as FanType).points || 0) + fanPointsUpdate } : u
      );
      setAllUsers(updatedAllUsers);

      if (currentUser && currentUser.id === fanId && currentUser.role === 'fan') {
        setCurrentUser(prev => prev ? ({...prev, points: (((prev as FanType).points || 0) + fanPointsUpdate) }) as AppUser : null);
      }
    }
  };

  const handleSubscribe = () => {
    if (!fanUser) {
      toast({ title: "Login Required", description: "Please login as a fan to subscribe.", variant: "destructive" });
      return;
    }
    if (!artistProfile || !artistProfile.subscriptionTier || artistProfile.subscriptionTier.price === undefined) {
      toast({ title: "Subscription Not Available", description: "This artist has not set up a subscription tier or price.", variant: "default" });
      return;
    }
    if (isSubscribed) {
      toast({ title: "Already Subscribed", description: "You are already subscribed to this artist.", variant: "default" });
      return;
    }

    const fanId = fanUser.id;
    const updatedArtistSubscribers = [...(artistProfile.subscribers || []), fanId];
    setArtistProfile(prev => prev ? ({ ...prev, subscribers: updatedArtistSubscribers }) : null);

    const newSubscription = { artistId: artistProfile.artistId, subscribedDate: Date.now() };
    const updatedFanSubscriptions = [...(fanUser.subscriptions || []), newSubscription];
    const pointsForSubscribing = 50;

    const updatedAllUsers = allUsers.map(u =>
      u.id === fanId && u.role === 'fan' ? {
        ...u,
        subscriptions: updatedFanSubscriptions,
        points: ((u as FanType).points || 0) + pointsForSubscribing
      } : u
    );
    setAllUsers(updatedAllUsers);

    if (currentUser && currentUser.id === fanId && currentUser.role === 'fan') {
      setCurrentUser(prev => prev ? ({
        ...prev,
        subscriptions: updatedFanSubscriptions,
        points: (((prev as FanType).points || 0) + pointsForSubscribing)
      }) as AppUser : null);
    }

    toast({ title: "Subscribed! (Mock Payment)", description: `You've subscribed to ${artistProfile.name}. You earned ${pointsForSubscribing} points!`});
  };

  const handleLinkClick = (points: number, platformName: string) => {
    if (!fanUser) {
        toast({ title: "Login to Earn Points", description: "Login as a fan to earn points for interacting.", variant: "default" });
        return;
    }
    toast({
      title: "Points Rewarded!",
      description: `You earned ${points} points for visiting ${platformName}.`,
    });

    const updatedAllUsers = allUsers.map(u =>
        u.id === fanUser.id && u.role === 'fan' ? { ...u, points: ((u as FanType).points || 0) + points } : u
    );
    setAllUsers(updatedAllUsers);

    if (currentUser && currentUser.id === fanUser.id && currentUser.role === 'fan') {
      setCurrentUser(prev => prev ? ({...prev, points: (((prev as FanType).points || 0) + points) }) as AppUser : null);
    }
  };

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

    setArtistPosts(prevPosts =>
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

    setArtistPosts(prevPosts =>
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

  const handleHashtagClick = (hashtag: string) => {
    const cleanedHashtag = hashtag.startsWith("#") ? hashtag.substring(1) : hashtag;
    router.push(`/?hashtag=${cleanedHashtag}`);
  };

  const streamingPlatforms: StreamingPlatformType[] = useMemo(() => {
    if (!artistProfile || !artistProfile.links) return [];
    return artistProfile.links.map(link => ({
      name: link.name,
      url: link.url,
      icon: getPlatformIcon(link.name),
      points: 10, 
    }));
  }, [artistProfile]);

  const leaderboardFans = useMemo(() => {
    return allUsers
      .filter(u => u.role === 'fan')
      .map(u => u as FanType)
      .sort((a,b) => (b.points || 0) - (a.points || 0))
      .slice(0,10); 
  }, [allUsers]);


  if (!isMounted || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background text-foreground">
        <SwayLogo />
        <p className="text-center text-xl mt-4">Loading artist profile...</p>
      </div>
    );
  }

  if (!artistProfile) {
    return (
       <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
        <div className="w-full max-w-2xl mx-auto space-y-8">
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
                {currentUser && currentUser.role === 'artist' && (
                    <Link href="/artist-admin" passHref>
                        <Button variant="ghost" size="icon" aria-label="New Post">
                            <PlusSquare className="w-6 h-6 text-muted-foreground hover:text-primary" />
                        </Button>
                    </Link>
                )}
                {currentUser && (
                    <Link href={currentUser.role === 'artist' ? `/artist/${currentUser.id}` : '/'} passHref>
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
                )}
                { currentUser && 
                    <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout">
                        <LogOut className="w-6 h-6 text-muted-foreground hover:text-primary" />
                    </Button>
                }
                <ThemeToggle />
                <Link href={currentUser?.role === 'artist' && currentUser.id === artistId ? "/artist-admin" : "/login"} passHref>
                <Button variant="ghost" size="icon" aria-label="Account Settings or Admin Panel">
                    <Settings className="w-6 h-6 text-muted-foreground hover:text-primary" />
                </Button>
                </Link>
            </div>
            </header>
            <Card>
                <CardHeader><CardTitle>Artist Not Found</CardTitle></CardHeader>
                <CardContent><p>The profile for this artist could not be loaded. It might not exist or is still being set up.</p>
                <Button onClick={() => router.push('/')} className="mt-4">Back to Feed</Button>
                </CardContent>
            </Card>
         </div>
      </main>
    );
  }

  const settingsLinkPath = (currentUser?.role === 'artist' && currentUser.id === artistId) ? "/artist-admin" : "/login";
  const loggedInUserProfileLink = currentUser.role === 'artist' ? `/artist/${currentUser.id}` : '/';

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

        <section className="flex flex-col items-center text-center w-full">
          <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-primary shadow-xl mb-4">
            <AvatarImage src={artistProfile.profilePictureDataUrl} alt={artistProfile.name} data-ai-hint="artist profile picture"/>
            <AvatarFallback className="text-4xl">
              {artistProfile.name?.substring(0,2).toUpperCase() || <UserCircle size={48}/>}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-4xl font-bold text-primary">{artistProfile.name}</h1>
          {artistProfile.bio && (
             <p className="text-lg text-muted-foreground mt-2 mb-4 max-w-md whitespace-pre-wrap">{artistProfile.bio}</p>
          )}
          <div className="flex items-center space-x-4 text-muted-foreground mb-4">
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-1"/> {followerCount} Followers
            </div>
            {fanUser && typeof fanUser.points === 'number' && (
               <div className="flex items-center">
                <Star className="w-5 h-5 mr-1 text-yellow-400 fill-yellow-400" /> {fanUser.points} Points
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm mb-6">
            <Button
              onClick={handleFollowToggle}
              variant={isFollowing ? "secondary" : "default"}
              className="flex-1 py-3 text-md"
              disabled={!fanUser}
              title={!fanUser ? "Login as a fan to follow" : (isFollowing ? `Unfollow ${artistProfile.name}` : `Follow ${artistProfile.name}`)}
            >
              {isFollowing ? <CheckCircle className="mr-2"/> : <PlusSquare className="mr-2"/>}
              {isFollowing ? "Following" : "Follow"}
            </Button>
            {artistProfile.subscriptionTier && artistProfile.subscriptionTier.price !== undefined && (
              <Button
                onClick={handleSubscribe}
                className="flex-1 py-3 text-md"
                disabled={!fanUser || isSubscribed}
                variant="outline"
              >
                {isSubscribed ? <CheckCircle className="mr-2"/> : <DollarSign className="mr-2"/>}
                {isSubscribed ? "Subscribed" : `Subscribe ($${artistProfile.subscriptionTier.price.toFixed(2)})`}
              </Button>
            )}
          </div>
          {!fanUser && <p className="text-xs text-muted-foreground mb-4">Login as a fan to follow or subscribe.</p>}
          {artistProfile.subscriptionTier && artistProfile.subscriptionTier.price !== undefined && artistProfile.subscriptionTier.description && (
             <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-md italic">Subscription includes: {artistProfile.subscriptionTier.description}</p>
          )}
        </section>

        <Separator className="my-6"/>

        {streamingPlatforms.length > 0 && (
          <section className="w-full space-y-3 mb-6">
            <h2 className="text-xl font-semibold text-center text-primary mb-3">Stream My Music</h2>
            <StreamingLinks platforms={streamingPlatforms} onLinkClick={handleLinkClick} />
          </section>
        )}
        
        {artistProfile.thirdPartyPaymentLinks && artistProfile.thirdPartyPaymentLinks.length > 0 && (
          <section className="w-full space-y-3 mb-6">
            <h2 className="text-xl font-semibold text-center text-primary mb-3">Support Directly</h2>
            {artistProfile.thirdPartyPaymentLinks.map(link => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="block">
                <Button variant="outline" className="w-full justify-start p-4 text-lg h-auto hover:bg-accent/20 transform transition-all duration-200 hover:scale-105 group">
                  <div className="flex items-center w-full">
                    <CreditCard className="w-6 h-6 mr-3 text-accent group-hover:text-primary transition-colors duration-200"/>
                    <span className="flex-grow text-left">{link.platform}</span>
                    <ExternalLink className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-accent transition-colors duration-200" />
                  </div>
                </Button>
              </a>
            ))}
          </section>
        )}

        {leaderboardFans.length > 0 && (
          <section className="w-full mb-6">
            <h2 className="text-xl font-semibold text-center text-primary mb-3">Top Supporters</h2>
            <Leaderboard fans={leaderboardFans} currentFanId={fanUser?.id} />
          </section>
        )}
        
        <Separator className="my-6"/>

        <section className="w-full">
          <h2 className="text-2xl font-bold tracking-tight text-center text-primary mb-6">
            Latest Posts by {artistProfile.name}
          </h2>
          {artistPosts.sort((a,b) => b.timestamp - a.timestamp).map(post => {
            const fanHasVotedInPoll = fanUser && post.poll ? post.poll.options.some(opt => opt.votes.includes(fanUser.id)) : false;
            const totalPollVotes = post.poll ? post.poll.options.reduce((sum, opt) => sum + opt.votes.length, 0) : 0;

            return (
              <Card key={post.id} className="w-full shadow-lg overflow-hidden mb-6" id={`post-${post.id}`}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10 border">
                      <AvatarImage src={post.artistProfilePictureUrl || artistProfile.profilePictureDataUrl} alt={post.artistName} data-ai-hint="artist profile"/>
                      <AvatarFallback>
                        {post.artistName?.substring(0,1).toUpperCase() || <UserCircle size={20}/>}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground">{post.artistName}</p>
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
                        data-ai-hint="post image content social"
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
          })}
          {artistPosts.length === 0 && (
            <p className="text-center text-muted-foreground py-10">This artist hasn't posted yet.</p>
          )}
        </section>

        <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sway. Connect with artists.</p>
        </footer>
      </div>
    </main>
  );
}
