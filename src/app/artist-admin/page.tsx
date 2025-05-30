
"use client";

import type { ChangeEvent } from 'react';
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm, useFieldArray, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import type { ArtistProfile, AppUser, Artist as ArtistType, Post } from '@/lib/types';
import { PostCreator } from '@/components/artist-admin/PostCreator';
import { Trash2, PlusCircle, User, Link as LinkIcon, Save, Home, MessageSquarePlus, LogOut } from 'lucide-react';
import { TuneSparkLogo } from '@/components/icons/TuneSparkLogo';

const CURRENT_USER_KEY = "tunespark-currentUser";
const ARTIST_PROFILE_BASE_KEY = "tunespark-artistProfile";
const ARTIST_POSTS_BASE_KEY = "tunespark-artistPosts";

const linkSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Platform name is required."),
  url: z.string().url("Please enter a valid URL."),
});

// Form data for the artist profile
const artistProfileFormSchema = z.object({
  name: z.string().min(1, "Artist display name is required."), // This is the public display name
  profilePictureDataUrl: z.string().optional(),
  links: z.array(linkSchema),
});

type ArtistProfileFormData = z.infer<typeof artistProfileFormSchema>;

export default function ArtistAdminPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [currentUser, setCurrentUser] = useLocalStorage<AppUser | null>(CURRENT_USER_KEY, null);
  
  const artistUser = useMemo(() => {
    if (currentUser && currentUser.role === 'artist') {
      return currentUser as ArtistType;
    }
    return null;
  }, [currentUser]);

  const artistProfileKey = useMemo(() => artistUser ? `${ARTIST_PROFILE_BASE_KEY}-${artistUser.id}` : null, [artistUser]);
  const artistPostsKey = useMemo(() => artistUser ? `${ARTIST_POSTS_BASE_KEY}-${artistUser.id}` : null, [artistUser]);

  const [storedProfile, setStoredProfile] = useLocalStorage<ArtistProfile | null>(artistProfileKey || "tunespark-dummyProfileKey", null);
  
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const { control, register, handleSubmit, reset, setValue, watch, formState: { errors, isDirty } } = useForm<ArtistProfileFormData>({
    resolver: zodResolver(artistProfileFormSchema),
    defaultValues: {
      name: "", // Will be populated from storedProfile or artistUser.username
      profilePictureDataUrl: undefined,
      links: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "links",
  });

  useEffect(() => {
    setIsMounted(true);
    if (!currentUser || currentUser.role !== 'artist') {
      router.push('/login');
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (isMounted && artistUser && artistProfileKey) {
      // If there's a stored profile for this artist, use it
      if (storedProfile) {
        const profileToReset: ArtistProfileFormData = {
          name: storedProfile.name, // Use stored display name
          profilePictureDataUrl: storedProfile.profilePictureDataUrl || undefined,
          links: storedProfile.links,
        };
        reset(profileToReset);
      } else {
        // If no stored profile, use the artist's username as the default display name
        reset({
          name: artistUser.username, // Default to username
          profilePictureDataUrl: undefined,
          links: [],
        });
      }
    }
  }, [isMounted, artistUser, storedProfile, reset, artistProfileKey]);
  
  const currentProfilePictureDataUrl = watch("profilePictureDataUrl");
  
  useEffect(() => {
    if (isMounted) { 
      if (currentProfilePictureDataUrl) {
        setProfilePicturePreview(currentProfilePictureDataUrl);
      } else {
        setProfilePicturePreview(null);
      }
    }
  }, [isMounted, currentProfilePictureDataUrl]);


  const handleProfilePictureChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({ title: "File too large", description: "Profile picture must be less than 2MB.", variant: "destructive" });
        e.target.value = ""; 
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast({ title: "Invalid file type", description: "Please select an image file.", variant: "destructive" });
        e.target.value = ""; 
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setValue("profilePictureDataUrl", dataUrl, { shouldDirty: true });
      };
      reader.readAsDataURL(file);
    } else {
      setValue("profilePictureDataUrl", undefined, { shouldDirty: true });
    }
  };

  const onSubmitArtistProfile: SubmitHandler<ArtistProfileFormData> = (data) => {
    if (!artistUser || !artistProfileKey) {
      toast({ title: "Error", description: "No artist logged in. Cannot save profile.", variant: "destructive" });
      return;
    }
    const updatedProfile: ArtistProfile = {
      artistId: artistUser.id,
      name: data.name, // This is the public display name
      profilePictureDataUrl: data.profilePictureDataUrl,
      links: data.links,
      followers: storedProfile?.followers || [], // Preserve existing followers
    };
    setStoredProfile(updatedProfile); // This saves to localStorage via useLocalStorage hook
    toast({ title: "Profile Saved", description: "Your artist profile has been updated." });
    reset(data); // Resets form's dirty state
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    router.push('/login');
  };

  if (!isMounted || !artistUser || !artistProfileKey || !artistPostsKey ) {
    return (
      <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
        <div className="w-full max-w-2xl mx-auto space-y-8">
          <header className="text-center py-6">
             <div className="flex justify-center mb-4">
                <TuneSparkLogo />
              </div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">
              Artist Admin Panel
            </h1>
          </header>
          <Card>
            <CardHeader><CardTitle>Loading Admin Panel...</CardTitle></CardHeader>
            <CardContent><p>Please wait or login.</p></CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center min-h-screen p-4 md:p-8 bg-background text-foreground font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center py-6">
           <div className="flex justify-center mb-4">
             <TuneSparkLogo />
           </div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Artist Admin Panel
          </h1>
          <p className="text-muted-foreground">Logged in as: {artistUser.username} ({artistUser.email})</p>
          <div className="mt-4 space-x-2">
            <Button variant="outline" onClick={() => router.push('/')}>
              <Home className="mr-2" />
              View Fan Page
            </Button>
             <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="mr-2" />
              Logout
            </Button>
          </div>
        </header>

        <form onSubmit={handleSubmit(onSubmitArtistProfile)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><User className="mr-2 text-primary" /> Artist Details</CardTitle>
              <CardDescription>Manage your public artist display name and profile picture.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="artistName" className="text-lg">Public Artist Name</Label>
                <Input
                  id="artistName"
                  {...register("name")}
                  placeholder="Your Public Artist Name"
                  className="mt-1"
                />
                {errors.name && <p className="text-destructive text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <Label htmlFor="profilePicture" className="text-lg">Profile Picture</Label>
                <Input
                  id="profilePicture"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                {profilePicturePreview && (
                  <div className="mt-4">
                    <Image src={profilePicturePreview} alt="Profile preview" width={128} height={128} className="rounded-full object-cover border-2 border-primary shadow-md" data-ai-hint="artist profile"/>
                  </div>
                )}
                {errors.profilePictureDataUrl && <p className="text-destructive text-sm mt-1">{errors.profilePictureDataUrl.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><LinkIcon className="mr-2 text-primary" /> Streaming Links</CardTitle>
              <CardDescription>Add and manage links to your music on various platforms.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-md space-y-3 bg-card-foreground/5">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold">Link #{index + 1}</h4>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove link">
                      <Trash2 className="w-5 h-5 text-destructive" />
                    </Button>
                  </div>
                  <div>
                    <Label htmlFor={`links.${index}.name`}>Platform Name</Label>
                    <Input
                      id={`links.${index}.name`}
                      {...register(`links.${index}.name`)}
                      placeholder="e.g., Spotify, Apple Music"
                      className="mt-1"
                    />
                    {errors.links?.[index]?.name && <p className="text-destructive text-sm mt-1">{errors.links[index]?.name?.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor={`links.${index}.url`}>URL</Label>
                    <Input
                      id={`links.${index}.url`}
                      {...register(`links.${index}.url`)}
                      placeholder="https://platform.com/yourartist"
                      className="mt-1"
                    />
                    {errors.links?.[index]?.url && <p className="text-destructive text-sm mt-1">{errors.links[index]?.url?.message}</p>}
                  </div>
                </div>
              ))}
               {errors.links && typeof errors.links.message === 'string' && <p className="text-destructive text-sm mt-1">{errors.links.message}</p>}
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ id: Date.now().toString(), name: "", url: "" })}
                className="w-full"
              >
                <PlusCircle className="mr-2" /> Add Link
              </Button>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full text-lg py-6" disabled={!isDirty}>
            <Save className="mr-2" /> Save Profile
          </Button>
        </form>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center"><MessageSquarePlus className="mr-2 text-primary" /> Create New Post</CardTitle>
                <CardDescription>Share a message and an optional photo with your fans on TuneSpark.</CardDescription>
            </CardHeader>
            <CardContent>
                <PostCreator 
                    currentArtistId={artistUser.id}
                    currentArtistName={watch("name") || artistUser.username} // Use form's current display name or username
                    currentArtistProfilePictureUrl={currentProfilePictureDataUrl}
                    postsStorageKey={artistPostsKey}
                />
            </CardContent>
        </Card>
        
         <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} TuneSpark. Manage your presence.</p>
        </footer>
      </div>
    </main>
  );
}
