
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
import { User, UserCog, LogIn, UserPlusIcon, Mail, Lock, VenetianMask, ArrowLeft } from 'lucide-react';
import type { AppUser, Fan, Artist, ArtistProfile } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/ThemeToggle";

const USERS_KEY = "sway-users";
const CURRENT_USER_KEY = "sway-currentUser";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile"; 

const SWAY_ARTIST_ID = "sway_official_artist";
const SWAY_USERNAME = "SWAY Official";
const SWAY_EMAIL = "starstruckunlimited@gmail.com";
const SWAY_PASSWORD = "sway_default_password"; 
const SWAY_PROFILE_PIC_DATA_URI = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCAxMDAgNTAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIGZpbGw9IiMyNjIyMjkiIC8+PHRleHQgeD0iNTAiIHk9IjMwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiNGOTczMTYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSJib2xkIj5TV0FZPC90ZXh0Pjwvc3ZnPg==";
const SWAY_BIO = "Welcome to SWAY! Follow us for platform updates, news, and tips on how to make the most of your experience.";


function LoginPageInternal() {
  const router = useRouter();
  const searchParams = useSearchParams(); 
  const { toast } = useToast();
  
  const [users, setUsers] = useLocalStorage<AppUser[]>(USERS_KEY, []);
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || "login");
  const [isMounted, setIsMounted] = useState(false);

  // Forgot Password State
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [forgotPasswordStep, setForgotPasswordStep] = useState<'enterEmail' | 'resetPassword'>('enterEmail');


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
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      toast({ title: "Missing Fields", description: "Please enter username/email and password.", variant: "destructive" });
      return;
    }
    const identifier = loginIdentifier.trim();
    const foundUser = users.find(user => 
      (user.username === identifier || user.email === identifier) && 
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
      toast({ title: "Login Failed", description: "Invalid username/email, password, or role.", variant: "destructive" });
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

  const handleSendResetInstructions = () => {
    if (!forgotEmail.trim()) {
      toast({ title: "Email Required", description: "Please enter your email address.", variant: "destructive" });
      return;
    }
    // Simulate sending email
    toast({ title: "Instructions Sent (Mock)", description: `If an account exists for ${forgotEmail}, mock reset instructions have been sent.` });
    setForgotPasswordStep('resetPassword');
  };

  const handleResetPasswordSubmit = () => {
    if (!newPassword || !confirmNewPassword) {
      toast({ title: "Missing Fields", description: "Please enter and confirm your new password.", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast({ title: "Passwords Do Not Match", description: "Your new passwords do not match.", variant: "destructive" });
      return;
    }

    const userIndex = users.findIndex(user => user.email === forgotEmail);
    if (userIndex === -1) {
      toast({ title: "User Not Found", description: "No account found with that email address.", variant: "destructive" });
      return;
    }

    const updatedUsers = [...users];
    updatedUsers[userIndex] = { ...updatedUsers[userIndex], password: newPassword };
    setUsers(updatedUsers);

    toast({ title: "Password Reset Successful", description: "Your password has been updated. You can now log in." });
    setShowForgotPassword(false);
    setForgotPasswordStep('enterEmail');
    setForgotEmail("");
    setNewPassword("");
    setConfirmNewPassword("");
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setForgotPasswordStep('enterEmail');
    setForgotEmail("");
    setNewPassword("");
    setConfirmNewPassword("");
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
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="flex justify-center mb-8">
        <SwayLogo />
      </div>

      {showForgotPassword ? (
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Reset Password</CardTitle>
            <CardDescription>
              {forgotPasswordStep === 'enterEmail' 
                ? "Enter your email to receive (mock) reset instructions."
                : `Enter a new password for ${forgotEmail}.`}
            </CardDescription>
          </CardHeader>
          {forgotPasswordStep === 'enterEmail' && (
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="forgotEmail" className="text-lg flex items-center"><Mail className="mr-2 opacity-70" />Your Email</Label>
                <Input 
                  id="forgotEmail" 
                  type="email"
                  placeholder="Enter your registered email" 
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="email"
                />
              </div>
            </CardContent>
          )}
          {forgotPasswordStep === 'resetPassword' && (
            <CardContent className="space-y-6 pt-6">
               <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-lg flex items-center"><Lock className="mr-2 opacity-70" />New Password</Label>
                <Input 
                  id="newPassword" 
                  type="password"
                  placeholder="Enter your new password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmNewPassword" className="text-lg flex items-center"><Lock className="mr-2 opacity-70" />Confirm New Password</Label>
                <Input 
                  id="confirmNewPassword" 
                  type="password"
                  placeholder="Confirm your new password" 
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="py-6 text-base"
                  autoComplete="new-password"
                />
              </div>
            </CardContent>
          )}
          <CardFooter className="flex flex-col space-y-3">
            {forgotPasswordStep === 'enterEmail' && (
              <Button onClick={handleSendResetInstructions} className="w-full text-lg py-6">
                Send Reset Instructions
              </Button>
            )}
            {forgotPasswordStep === 'resetPassword' && (
              <Button onClick={handleResetPasswordSubmit} className="w-full text-lg py-6">
                Set New Password
              </Button>
            )}
            <Button variant="outline" onClick={handleBackToLogin} className="w-full text-lg py-6">
              <ArrowLeft className="mr-2"/> Back to Login
            </Button>
          </CardFooter>
        </Card>
      ) : (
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
                  <Label htmlFor="loginIdentifier" className="text-lg flex items-center"><VenetianMask className="mr-2 opacity-70" />Username or Email</Label>
                  <Input 
                    id="loginIdentifier" 
                    placeholder="Enter username or email" 
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="py-6 text-base"
                    autoComplete="username email"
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
                <Button variant="link" className="px-0 font-normal text-sm h-auto py-0 self-start mt-1 text-muted-foreground hover:text-primary" onClick={() => {setShowForgotPassword(true); setForgotPasswordStep('enterEmail');}}>
                  Forgot Password?
                </Button>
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
      )}
       <footer className="text-center py-8 mt-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sway. Connect with artists.</p>
        </footer>
    </main>
  );
}

function LoginPageLoadingFallback() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="flex justify-center mb-8">
        <SwayLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Skeleton className="h-8 w-3/4 mx-auto" /> 
          <Skeleton className="h-4 w-1/2 mx-auto mt-2" /> 
        </CardHeader>
        <div className="grid grid-cols-2 p-1 bg-muted rounded-md mx-6 mb-6"> 
            <Skeleton className="h-10 rounded-sm" />
            <Skeleton className="h-10 rounded-sm" />
        </div>
        <CardContent className="space-y-6 pt-6"> 
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/3" /> 
            <Skeleton className="h-12 w-full" /> 
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" /> 
            <Skeleton className="h-12 w-full" /> 
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
            <Skeleton className="h-4 w-3/4 mx-auto mb-2"/> 
            <Skeleton className="h-12 w-full" /> 
            <Skeleton className="h-12 w-full" /> 
        </CardFooter>
      </Card>
      <footer className="text-center py-8 mt-8 text-muted-foreground">
        <Skeleton className="h-4 w-1/3 mx-auto" />
      </footer>
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<LoginPageLoadingFallback />}>
      <LoginPageInternal />
    </Suspense>
  );
}

    