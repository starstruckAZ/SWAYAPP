
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import { TuneSparkLogo } from '@/components/icons/TuneSparkLogo';
import { User, UserCog, LogIn, UserPlusIcon, Mail, AtSign } from 'lucide-react';
import type { AppUser, Fan, Artist } from '@/lib/types';

const USERS_KEY = "tunespark-users";
const CURRENT_USER_KEY = "tunespark-currentUser";

export default function AccountPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [users, setUsers] = useLocalStorage<AppUser[]>(USERS_KEY, []);
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  
  const [activeTab, setActiveTab] = useState("login");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && currentUser) {
      if (currentUser.role === 'fan') router.push('/');
      if (currentUser.role === 'artist') router.push('/artist-admin');
    }
  }, [isMounted, currentUser, router]);

  const handleLogin = (role: 'fan' | 'artist') => {
    if (!loginUsername.trim() || !loginEmail.trim()) {
      toast({ title: "Missing Fields", description: "Please enter username and email.", variant: "destructive" });
      return;
    }
    const foundUser = users.find(user => user.username === loginUsername.trim() && user.email === loginEmail.trim() && user.role === role);
    if (foundUser) {
      setCurrentUser(foundUser);
      toast({ title: "Login Successful", description: `Welcome back, ${foundUser.username}!` });
      router.push(role === 'fan' ? '/' : '/artist-admin');
    } else {
      toast({ title: "Login Failed", description: "Invalid credentials or role.", variant: "destructive" });
    }
  };

  const handleSignup = (role: 'fan' | 'artist') => {
    if (!signupUsername.trim() || !signupEmail.trim()) {
      toast({ title: "Missing Fields", description: "Please enter username and email.", variant: "destructive" });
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
      ? { id: `user_${Date.now()}`, username: signupUsername.trim(), email: signupEmail.trim(), role: 'fan', points: 0 }
      : { id: `user_${Date.now()}`, username: signupUsername.trim(), email: signupEmail.trim(), role: 'artist' };
    
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    toast({ title: "Signup Successful", description: `Welcome, ${newUser.username}!` });
    router.push(role === 'fan' ? '/' : '/artist-admin');
  };
  
  if (!isMounted) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
         <div className="flex justify-center mb-8">
            <TuneSparkLogo />
          </div>
        <Card className="w-full max-w-md">
            <CardHeader><CardTitle>Loading...</CardTitle></CardHeader>
            <CardContent><p>Please wait.</p></CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="flex justify-center mb-8">
        <TuneSparkLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">TuneSpark Account</CardTitle>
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
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-3">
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
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-3">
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
          <p>&copy; {new Date().getFullYear()} TuneSpark. Spark your connection.</p>
        </footer>
    </main>
  );
}
