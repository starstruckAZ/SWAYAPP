
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import { TuneSparkLogo } from '@/components/icons/TuneSparkLogo';
import { User, UserCog, LogIn } from 'lucide-react';

const FAN_NAME_KEY = "tunespark-fanName";
const ARTIST_PASSWORD = "tunesparkadmin"; // Simple hardcoded password for now

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [storedFanName, setStoredFanName] = useLocalStorage<string | null>(FAN_NAME_KEY, null);

  const [fanNameInput, setFanNameInput] = useState("");
  const [artistPasswordInput, setArtistPasswordInput] = useState("");
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || "fan");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  useEffect(() => {
    // If already logged in as a fan, redirect to home
    if (isMounted && storedFanName && activeTab === "fan") {
      // router.push('/'); // Commented out to allow access to login page even if fanName is set
    }
  }, [isMounted, storedFanName, router, activeTab]);

  const handleFanLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (fanNameInput.trim()) {
      setStoredFanName(fanNameInput.trim());
      toast({
        title: "Welcome to TuneSpark!",
        description: `Your name ${fanNameInput.trim()} has been saved.`,
      });
      router.push('/');
    } else {
      toast({
        title: "Name Required",
        description: "Please enter your name.",
        variant: "destructive",
      });
    }
  };

  const handleArtistLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (artistPasswordInput === ARTIST_PASSWORD) {
      toast({
        title: "Artist Access Granted",
        description: "Redirecting to your admin panel...",
      });
      router.push('/artist-admin');
    } else {
      toast({
        title: "Access Denied",
        description: "Incorrect password for artist panel.",
        variant: "destructive",
      });
    }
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
    )
  }


  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="flex justify-center mb-8">
        <TuneSparkLogo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Join TuneSpark</CardTitle>
          <CardDescription>Connect with artists or manage your profile.</CardDescription>
        </CardHeader>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="fan" className="py-3 text-base">
              <User className="mr-2" /> Fan
            </TabsTrigger>
            <TabsTrigger value="artist" className="py-3 text-base">
              <UserCog className="mr-2" /> Artist
            </TabsTrigger>
          </TabsList>
          <TabsContent value="fan">
            <form onSubmit={handleFanLogin}>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="fanName" className="text-lg">Your Fan Name</Label>
                  <Input 
                    id="fanName" 
                    placeholder="Enter your name" 
                    value={fanNameInput}
                    onChange={(e) => setFanNameInput(e.target.value)}
                    required 
                    className="py-6 text-base"
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full text-lg py-6">
                  <LogIn className="mr-2"/> Enter TuneSpark
                </Button>
              </CardFooter>
            </form>
          </TabsContent>
          <TabsContent value="artist">
            <form onSubmit={handleArtistLogin}>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="artistPassword" className="text-lg">Artist Password</Label>
                  <Input 
                    id="artistPassword" 
                    type="password" 
                    placeholder="Enter admin password" 
                    value={artistPasswordInput}
                    onChange={(e) => setArtistPasswordInput(e.target.value)}
                    required
                    className="py-6 text-base"
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full text-lg py-6">
                   <LogIn className="mr-2"/> Access Admin Panel
                </Button>
              </CardFooter>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
       <footer className="text-center py-8 mt-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} TuneSpark. Spark your connection.</p>
        </footer>
    </main>
  );
}
