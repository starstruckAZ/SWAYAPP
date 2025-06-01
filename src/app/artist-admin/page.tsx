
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import type { ArtistProfile, AppUser, Artist as ArtistType, Post, ThirdPartyPaymentLink } from '@/lib/types';
import { PostCreator } from '@/components/artist-admin/PostCreator';
import { Trash2, PlusCircle, User, Link as LinkIcon, Save, Home, MessageSquarePlus, LogOut, DollarSign, CreditCard, Settings } from 'lucide-react';
import { SwayLogo } from '@/components/icons/SwayLogo';
import { ThemeToggle } from "@/components/ThemeToggle"; // Added ThemeToggle import

const CURRENT_USER_KEY = "sway-currentUser";
const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile";
const ARTIST_POSTS_BASE_KEY = "sway-artistPosts";

const linkSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Platform name is required."),
  url: z.string().url("Please enter a valid URL."),
});

const thirdPartyPaymentLinkSchema = z.object({
  id: z.string(),
  platform: z.string().min(1, "Payment platform name is required."),
  url: z.string().url("Please enter a valid URL for the payment link."),
});

const subscriptionTierSchema = z.object({
  price: z.coerce.number().min(0, "Price cannot be negative.").optional(),
  description: z.string().max(200, "Subscription benefits description is too long.").optional(), 
}).optional();

const artistProfileFormSchema = z.object({
  name: z.string().min(1, "Artist display name is required."),
  bio: z.string().max(500, "Bio is too long. Max 500 characters.").optional(),
  profilePictureDataUrl: z.string().optional(),
  links: z.array(linkSchema),
  subscriptionTier: subscriptionTierSchema,
  thirdPartyPaymentLinks: z.array(thirdPartyPaymentLinkSchema),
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

  const [storedProfile, setStoredProfile] = useLocalStorage<ArtistProfile | null>(artistProfileKey || "sway-dummyProfileKey", null);
  
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const { control, register, handleSubmit, reset, setValue, watch, formState: { errors, isDirty } } = useForm<ArtistProfileFormData>({
    resolver: zodResolver(artistProfileFormSchema),
    defaultValues: {
      name: "", 
      bio: "",
      profilePictureDataUrl: undefined,
      links: [],
      subscriptionTier: { price: undefined, description: "" },
      thirdPartyPaymentLinks: [],
    }
  });

  const { fields: streamingLinksFields, append: appendStreamingLink, remove: removeStreamingLink } = useFieldArray({
    control,
    name: "links",
  });

  const { fields: paymentLinksFields, append: appendPaymentLink, remove: removePaymentLink } = useFieldArray({
    control,
    name: "thirdPartyPaymentLinks",
  });

  useEffect(() => {
    setIsMounted(true);
    if (currentUser === null || currentUser?.role !== 'artist') {
      if (isMounted) router.push('/login');
    }
  }, [currentUser, router, isMounted]);

  useEffect(() => {
    if (isMounted && artistUser && artistProfileKey) {
      if (storedProfile) {
        const profileToReset: ArtistProfileFormData = {
          name: storedProfile.name,
          bio: storedProfile.bio || "",
          profilePictureDataUrl: storedProfile.profilePictureDataUrl || undefined,
          links: storedProfile.links || [],
          subscriptionTier: storedProfile.subscriptionTier || { price: undefined, description: "" },
          thirdPartyPaymentLinks: storedProfile.thirdPartyPaymentLinks || [],
        };
        reset(profileToReset);
      } else {
        reset({
          name: artistUser.username, 
          bio: "",
          profilePictureDataUrl: undefined,
          links: [],
          subscriptionTier: { price: undefined, description: "" },
          thirdPartyPaymentLinks: [],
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
      if (file.size > 2 * 1024 * 1024) { 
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
      name: data.name, 
      bio: data.bio,
      profilePictureDataUrl: data.profilePictureDataUrl,
      links: data.links,
      followers: storedProfile?.followers || [], 
      subscriptionTier: (data.subscriptionTier?.price !== undefined || data.subscriptionTier?.description ) ? 
        { price: data.subscriptionTier.price, description: data.subscriptionTier.description || "" } : undefined,
      subscribers: storedProfile?.subscribers || [], 
      thirdPartyPaymentLinks: data.thirdPartyPaymentLinks,
    };
    setStoredProfile(updatedProfile); 
    toast({ title: "Profile Saved", description: "Your artist profile has been updated." });
    reset(data); 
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
                <SwayLogo />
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
             <SwayLogo />
           </div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            Artist Admin Panel
          </h1>
          <p className="text-muted-foreground">Logged in as: {artistUser.username} ({artistUser.email})</p>
          <div className="mt-4 space-x-2 flex items-center justify-center">
            <Button variant="outline" onClick={() => router.push(`/artist/${artistUser.id}`)}>
              <Home className="mr-2" />
              View My Artist Page
            </Button>
             <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="mr-2" />
              Logout
            </Button>
            <ThemeToggle />
            <Button variant="ghost" size="icon" disabled> {/* Placeholder for settings */}
              <Settings className="mr-2" />
            </Button>
          </div>
        </header>

        <form onSubmit={handleSubmit(onSubmitArtistProfile)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><User className="mr-2 text-primary" /> Artist Details</CardTitle>
              <CardDescription>Manage your public artist display name, bio, and profile picture.</CardDescription>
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
                <Label htmlFor="artistBio" className="text-lg">Artist Bio</Label>
                <Textarea
                  id="artistBio"
                  {...register("bio")}
                  placeholder="Tell your fans about yourself (max 500 characters)"
                  className="mt-1 min-h-[100px]"
                  maxLength={500}
                />
                {errors.bio && <p className="text-destructive text-sm mt-1">{errors.bio.message}</p>}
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
              {streamingLinksFields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-md space-y-3 bg-card-foreground/5">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold">Link #{index + 1}</h4>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeStreamingLink(index)} aria-label="Remove link">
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
                onClick={() => appendStreamingLink({ id: Date.now().toString(), name: "", url: "" })}
                className="w-full"
              >
                <PlusCircle className="mr-2" /> Add Streaming Link
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><DollarSign className="mr-2 text-primary" /> Subscription Tier</CardTitle>
              <CardDescription>Set up your fan subscription (optional). Describe the benefits fans receive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="subscriptionTier.price" className="text-lg">Subscription Price (USD per month)</Label>
                <Input
                  id="subscriptionTier.price"
                  type="number"
                  step="0.01"
                  {...register("subscriptionTier.price")}
                  placeholder="e.g., 4.99 (Leave blank if no subscription)"
                  className="mt-1"
                />
                {errors.subscriptionTier?.price && <p className="text-destructive text-sm mt-1">{errors.subscriptionTier.price.message}</p>}
              </div>
              <div>
                <Label htmlFor="subscriptionTier.description" className="text-lg">Subscription Benefits Description</Label>
                <Textarea
                  id="subscriptionTier.description"
                  {...register("subscriptionTier.description")}
                  placeholder="e.g., Access to exclusive content, behind-the-scenes, early releases..."
                  className="mt-1 min-h-[80px]"
                  maxLength={200}
                />
                {errors.subscriptionTier?.description && <p className="text-destructive text-sm mt-1">{errors.subscriptionTier.description.message}</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><CreditCard className="mr-2 text-primary" /> Third-Party Payment Links</CardTitle>
              <CardDescription>Add links to your PayPal, Cash App, etc.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentLinksFields.map((field, index) => (
                <div key={field.id} className="p-4 border rounded-md space-y-3 bg-card-foreground/5">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold">Payment Link #{index + 1}</h4>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removePaymentLink(index)} aria-label="Remove payment link">
                      <Trash2 className="w-5 h-5 text-destructive" />
                    </Button>
                  </div>
                  <div>
                    <Label htmlFor={`thirdPartyPaymentLinks.${index}.platform`}>Platform Name</Label>
                    <Input
                      id={`thirdPartyPaymentLinks.${index}.platform`}
                      {...register(`thirdPartyPaymentLinks.${index}.platform`)}
                      placeholder="e.g., PayPal, Cash App, Venmo"
                      className="mt-1"
                    />
                    {errors.thirdPartyPaymentLinks?.[index]?.platform && <p className="text-destructive text-sm mt-1">{errors.thirdPartyPaymentLinks[index]?.platform?.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor={`thirdPartyPaymentLinks.${index}.url`}>Link URL / Username</Label>
                    <Input
                      id={`thirdPartyPaymentLinks.${index}.url`}
                      {...register(`thirdPartyPaymentLinks.${index}.url`)}
                      placeholder="e.g., https://paypal.me/yourname or $yourcashapp"
                      className="mt-1"
                    />
                    {errors.thirdPartyPaymentLinks?.[index]?.url && <p className="text-destructive text-sm mt-1">{errors.thirdPartyPaymentLinks[index]?.url?.message}</p>}
                  </div>
                </div>
              ))}
              {errors.thirdPartyPaymentLinks && typeof errors.thirdPartyPaymentLinks.message === 'string' && <p className="text-destructive text-sm mt-1">{errors.thirdPartyPaymentLinks.message}</p>}
              <Button
                type="button"
                variant="outline"
                onClick={() => appendPaymentLink({ id: Date.now().toString(), platform: "", url: "" })}
                className="w-full"
              >
                <PlusCircle className="mr-2" /> Add Payment Link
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
                <CardDescription>Share a message and an optional photo with your fans on Sway.</CardDescription>
            </CardHeader>
            <CardContent>
                <PostCreator 
                    currentArtistId={artistUser.id}
                    currentArtistName={watch("name") || artistUser.username} 
                    currentArtistProfilePictureUrl={currentProfilePictureDataUrl}
                    postsStorageKey={artistPostsKey}
                />
            </CardContent>
        </Card>
        
         <footer className="text-center py-8 text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Sway. Manage your presence.</p>
        </footer>
      </div>
    </main>
  );
}
