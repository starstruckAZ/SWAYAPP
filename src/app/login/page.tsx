
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import { SwayLogo } from '@/components/icons/SwayLogo';
import { User, UserCog, LogIn, UserPlusIcon, Mail, Lock } from 'lucide-react';
import type { AppUser, Fan, Artist, ArtistProfile } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";

const USERS_KEY = "sway-users";
const CURRENT_USER_KEY = "sway-currentUser";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile"; // For SWAY profile

// SWAY Official Account Details
const SWAY_ARTIST_ID = "sway_official_artist";
const SWAY_USERNAME = "SWAY Official";
const SWAY_EMAIL = "starstruckunlimited@gmail.com";
const SWAY_PASSWORD = "sway_default_password"; // Prototype only
const SWAY_PROFILE_PIC_DATA_URI = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCAxMDAgNTAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIGZpbGw9IiMyNjIyMjkiIC8+PHRleHQgeD0iNTAiIHk9IjMwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiNGOTczMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSJib2xkIj5TV0FZPC90ZXh0Pjwvc3ZnPg==";
const SWAY_BIO = "Welcome to SWAY! Follow us for platform updates, news, and tips on how to make the most of your experience.";


// This component contains the original logic that uses useSearchParams
function LoginPageInternal() {
  const router = useRouter();
  const searchParams = useSearchParams(); 
  const { toast } = useToast();
  
  const [users, setUsers] = useLocalStorage<AppUser[]>(USERS_KEY, []);
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || "login");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []); 

  useEffect(() => {
    if (isMounted && currentUser) {
      if (currentUser.role === 'fan') {
        router.push('/');
      } else if (currentUser.role === 'artist') {
        router.push('/artist-admin');
      }
    }
  }, [isMounted, currentUser, router]); 

  // Seed SWAY official account if it doesn't exist
  useEffect(() => {
    if (isMounted) {
      const swayUserExists = users.some(user => user.id === SWAY_ARTIST_ID);
      if (!swayUserExists) {
        const swayArtistUser: Artist = {
          id: SWAY_ARTIST_ID,
          username: SWAY_USERNAME,
          email: SWAY_EMAIL,
          role: 'artist',
          password: SWAY_PASSWORD,
        };
        setUsers(prevUsers => [...prevUsers, swayArtistUser]);
      }

      const swayProfileKey = `${ARTIST_PROFILE_BASE_KEY}-${SWAY_ARTIST_ID}`;
      const storedSwayProfile = localStorage.getItem(swayProfileKey);
      if (!storedSwayProfile) {
        const swayArtistProfile: ArtistProfile = {
          artistId: SWAY_ARTIST_ID,
          name: SWAY_USERNAME,
          bio: SWAY_BIO,
          profilePictureDataUrl: SWAY_PROFILE_PIC_DATA_URI,
          links: [],
          followers: [],
          subscribers: [],
          thirdPartyPaymentLinks: [],
        };
        localStorage.setItem(swayProfileKey, JSON.stringify(swayArtistProfile));
      }
    }
  }, [isMounted, users, setUsers]);


  const handleLogin = (role: 'fan' | 'artist') => {
    if (!loginUsername.trim() || !loginEmail.trim() || !loginPassword.trim()) {
      toast({ title: "Missing Fields", description: "Please enter username, email, and password.", variant: "destructive" });
      return;
    }
    const foundUser = users.find(user => 
      user.username === loginUsername.trim() && 
      user.email === loginEmail.trim() && 
      user.role === role
    );

    if (foundUser) {
      if (foundUser.password === loginPassword) { 
        setCurrentUser(foundUser);
        toast({ title: "Login Successful", description: `Welcome back, ${foundUser.username}!` });
        router.push(role === 'fan' ? '/' : '/artist-admin');
      } else {
        toast({ title: "Login Failed", description: "Invalid password.", variant: "destructive" });
      }
    } else {
      toast({ title: "Login Failed", description: "Invalid username, email, or role.", variant: "destructive" });
    }
  };

  const handleSignup = (role: 'fan' | 'artist') => {
    if (!signupUsername.trim() || !signupEmail.trim() || !signupPassword.trim() || !signupConfirmPassword.trim()) {
      toast({ title: "Missing Fields", description: "Please fill in all fields.", variant: "destructive" });
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      toast({ title: "Signup Failed", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    if (users.some(user => user.username === signupUsername.trim())) {
      toast({ title: "Signup Failed", description: "Username already taken.", variant: "destructive" });
      return;
    }
    if (users.some(user => user.email === signupEmail.trim() && user.role === role)) {
      toast({ title: "Signup Failed", description: "Email already registered for this role.", variant: "destructive" });
      return;
    }

    const newUser: AppUser = role === 'fan' 
      ? { id: `user_${Date.now()}_${Math.random().toString(36).substring(2,9)}`, username: signupUsername.trim(), email: signupEmail.trim(), role: 'fan', password: signupPassword.trim(), points: 0, subscriptions: [] }
      : { id: `user_${Date.now()}_${Math.random().toString(36).substring(2,9)}`, username: signupUsername.trim(), email: signupEmail.trim(), role: 'artist', password: signupPassword.trim() };
    
    setUsers(prevUsers => [...prevUsers, newUser]);
    setCurrentUser(newUser);
    toast({ title: "Signup Successful", description: `Welcome, ${newUser.username}!` });

    // Auto-follow SWAY Official account
    const swayProfileKey = `${ARTIST_PROFILE_BASE_KEY}-${SWAY_ARTIST_ID}`;
    const storedSwayProfileString = localStorage.getItem(swayProfileKey);
    if (storedSwayProfileString) {
      try {
        const swayProfile: ArtistProfile = JSON.parse(storedSwayProfileString);
        if (swayProfile && swayProfile.followers && !swayProfile.followers.includes(newUser.id)) {
          swayProfile.followers.push(newUser.id);
          localStorage.setItem(swayProfileKey, JSON.stringify(swayProfile));
          toast({ title: "Auto-followed SWAY Official", description: "You are now following SWAY for updates!"});
        }
      } catch (e) {
        console.error("Failed to update SWAY Official followers", e);
      }
    }
    
    router.push(role === 'fan' ? '/' : '/artist-admin');
  };
  
  if (!isMounted) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
         <div className="flex justify-center mb-8">
            <SwayLogo />
          </div>
        <Card className="w-full max-w-md">
            <CardHeader><CardTitle>Initializing...</CardTitle></CardHeader>
            <CardContent><p>Please wait.</p></CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="flex justify-center mb-8">
        <SwayLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Sway Account</CardTitle>
          <CardDescription>Login or create an account to continue.</CardDescription>
        </CardHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="py-3 text-base">
              <LogIn className="mr-2" /> Login
            </TabsTrigger>
            <TabsTrigger value="signup" className="py-3 text-base">
              <UserPlusIcon className="mr-2" /> Sign Up
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="loginUsername" className="text-lg flex items-center"><User className="mr-2 opacity-70" />Username</Label>
                <Input 
                  id="loginUsername" 
                  placeholder="Enter your username" 
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loginEmail" className="text-lg flex items-center"><Mail className="mr-2 opacity-70" />Email</Label>
                <Input 
                  id="loginEmail" 
                  type="email"
                  placeholder="Enter your email" 
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loginPassword" className="text-lg flex items-center"><Lock className="mr-2 opacity-70" />Password</Label>
                <Input 
                  id="loginPassword" 
                  type="password"
                  placeholder="Enter your password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="current-password"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-3">
              <p className="text-xs text-muted-foreground text-center mb-2 px-4">
                Note: For prototype purposes, passwords are not securely stored. Do not use real passwords.
              </p>
              <Button onClick={() => handleLogin('fan')} className="w-full text-lg py-6">
                <LogIn className="mr-2"/> Login as Fan
              </Button>
              <Button onClick={() => handleLogin('artist')} variant="outline" className="w-full text-lg py-6">
                <UserCog className="mr-2"/> Login as Artist
              </Button>
            </CardFooter>
          </TabsContent>

          <TabsContent value="signup">
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="signupUsername" className="text-lg flex items-center"><User className="mr-2 opacity-70" />Choose Username</Label>
                <Input 
                  id="signupUsername" 
                  placeholder="Create a username" 
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="new-username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signupEmail" className="text-lg flex items-center"><Mail className="mr-2 opacity-70" />Your Email</Label>
                <Input 
                  id="signupEmail" 
                  type="email"
                  placeholder="Enter your email" 
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signupPassword" className="text-lg flex items-center"><Lock className="mr-2 opacity-70" />Create Password</Label>
                <Input 
                  id="signupPassword" 
                  type="password"
                  placeholder="Create a password" 
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signupConfirmPassword" className="text-lg flex items-center"><Lock className="mr-2 opacity-70" />Confirm Password</Label>
                <Input 
                  id="signupConfirmPassword" 
                  type="password"
                  placeholder="Confirm your password" 
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="new-password"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-3">
              <p className="text-xs text-muted-foreground text-center mb-2 px-4">
                 Note: For prototype purposes, passwords are not securely stored. Do not use real passwords.
              </p>
              <Button onClick={() => handleSignup('fan')} className="w-full text-lg py-6">
                <UserPlusIcon className="mr-2"/> Sign Up as Fan
              </Button>
              <Button onClick={() => handleSignup('artist')} variant="outline" className="w-full text-lg py-6">
                <UserCog className="mr-2"/> Sign Up as Artist
              </Button>
            </CardFooter>
          </TabsContent>
        </Tabs>
      </Card>
       <footer className="text-center py-8 mt-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sway. Connect with artists.</p>
        </footer>
    </main>
  );
}

// Fallback component for Suspense
function LoginPageLoadingFallback() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="flex justify-center mb-8">
        <SwayLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Skeleton className="h-8 w-3/4 mx-auto" /> {/* CardTitle */}
          <Skeleton className="h-4 w-1/2 mx-auto mt-2" /> {/* CardDescription */}
        </CardHeader>
        <div className="grid grid-cols-2 p-1 bg-muted rounded-md mx-6 mb-6"> {/* TabsList Skeleton */}
            <Skeleton className="h-10 rounded-sm" />
            <Skeleton className="h-10 rounded-sm" />
        </div>
        <CardContent className="space-y-6 pt-6"> {/* Mimicking one tab's content */}
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" /> {/* Label */}
            <Skeleton className="h-12 w-full" /> {/* Input */}
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" /> {/* Label */}
            <Skeleton className="h-12 w-full" /> {/* Input */}
          </div>
           <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" /> {/* Label */}
            <Skeleton className="h-12 w-full" /> {/* Input */}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
            <Skeleton className="h-4 w-3/4 mx-auto mb-2"/> {/* Note */}
            <Skeleton className="h-12 w-full" /> {/* Button */}
            <Skeleton className="h-12 w-full" /> {/* Button */}
        </CardFooter>
      </Card>
      <footer className="text-center py-8 mt-8 text-muted-foreground">
        <Skeleton className="h-4 w-1/3 mx-auto" />
      </footer>
    </main>
  );
}

// The default export which wraps the actual content with Suspense
export default function AccountPage() {
  return (
    <Suspense fallback={<LoginPageLoadingFallback />}>
      <LoginPageInternal />
    </Suspense>
  );
}

    