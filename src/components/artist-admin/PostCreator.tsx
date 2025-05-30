
"use client";

import type { ChangeEvent } from 'react';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from '@/hooks/use-local-storage';
import type { Post, ArtCategory } from '@/lib/types';
import { ART_CATEGORIES } from '@/lib/types';
import { Send, ImagePlus, Loader2, Tag, Layers } from 'lucide-react';

const postSchema = z.object({
  message: z.string().min(1, "Message cannot be empty.").max(500, "Message is too long."),
  photo: z.any().optional()
    .refine(files => !files || files.length === 0 || (files?.[0]?.type.startsWith("image/")), "Only image files are allowed.")
    .refine(files => !files || files.length === 0 || (files?.[0]?.size <= 2 * 1024 * 1024), "Photo must be less than 2MB."),
  hashtags: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

type PostFormData = z.infer<typeof postSchema>;

interface PostCreatorProps {
  currentArtistId: string;
  currentArtistName: string;
  currentArtistProfilePictureUrl?: string | null;
  postsStorageKey: string;
}

export function PostCreator({ currentArtistId, currentArtistName, currentArtistProfilePictureUrl, postsStorageKey }: PostCreatorProps) {
  const { toast } = useToast();
  const [storedPosts, setStoredPosts] = useLocalStorage<Post[]>(postsStorageKey, []);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      message: "",
      photo: undefined,
      hashtags: "",
      categories: [],
    }
  });

  const photoFile = watch("photo");
  const selectedCategories = watch("categories") || [];

  useEffect(() => {
    if (photoFile && photoFile.length > 0) {
      const file = photoFile[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotoPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPhotoPreview(null);
      }
    } else {
      setPhotoPreview(null);
    }
  }, [photoFile]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
        setValue("photo", files, { shouldValidate: true });
    } else {
        setValue("photo", undefined, { shouldValidate: true });
        setPhotoPreview(null);
    }
  };

  const handleCategoryChange = (category: ArtCategory) => {
    const currentCategories = selectedCategories;
    const newCategories = currentCategories.includes(category)
      ? currentCategories.filter(c => c !== category)
      : [...currentCategories, category];
    setValue("categories", newCategories, { shouldValidate: true });
  };

  const parseHashtags = (tagsString?: string): string[] => {
    if (!tagsString) return [];
    return tagsString
      .split(/\s+/)
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .map(tag => (tag.startsWith('#') ? tag : `#${tag}`))
      .filter((tag, index, self) => self.indexOf(tag) === index); // Remove duplicates
  };

  const onSubmit: SubmitHandler<PostFormData> = async (data) => {
    setIsSubmitting(true);
    let photoDataUrl: string | undefined = undefined;

    if (data.photo && data.photo.length > 0) {
      const file = data.photo[0];
      photoDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    const finalHashtags = parseHashtags(data.hashtags);

    const newPost: Post = {
      id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      artistId: currentArtistId,
      artistName: currentArtistName,
      artistProfilePictureUrl: currentArtistProfilePictureUrl || undefined,
      message: data.message,
      photoDataUrl,
      timestamp: Date.now(),
      likes: [],
      comments: [],
      hashtags: finalHashtags,
      categories: data.categories as ArtCategory[],
    };

    setStoredPosts(prevPosts => [newPost, ...prevPosts].sort((a, b) => b.timestamp - a.timestamp));
    toast({
      title: "Post Created!",
      description: "Your new post has been shared.",
    });
    reset();
    setPhotoPreview(null);
    const photoInput = document.getElementById('postPhoto') as HTMLInputElement | null;
    if (photoInput) {
        photoInput.value = "";
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="postMessage" className="text-lg">Message</Label>
        <Textarea
          id="postMessage"
          {...register("message")}
          placeholder="What's on your mind?"
          className="mt-1 min-h-[120px]"
          maxLength={500}
        />
        {errors.message && <p className="text-destructive text-sm mt-1">{errors.message.message}</p>}
      </div>

      <div>
        <Label htmlFor="postPhoto" className="text-lg flex items-center"><ImagePlus className="mr-2 opacity-70" />Add Photo (Optional)</Label>
        <Input
          id="postPhoto"
          type="file"
          accept="image/*"
          {...register("photo")}
          onChange={handlePhotoChange}
          className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
        />
        {errors.photo && <p className="text-destructive text-sm mt-1">{errors.photo.message as string}</p>}
        {photoPreview && (
          <div className="mt-4">
            <Image src={photoPreview} alt="Photo preview" width={150} height={150} className="rounded-md object-cover border shadow-md" data-ai-hint="post content image"/>
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="postHashtags" className="text-lg flex items-center"><Tag className="mr-2 opacity-70"/>Hashtags (Optional)</Label>
        <Input
          id="postHashtags"
          {...register("hashtags")}
          placeholder="e.g. #livemusic #newalbum #art"
          className="mt-1"
        />
        {errors.hashtags && <p className="text-destructive text-sm mt-1">{errors.hashtags.message}</p>}
      </div>

      <div>
        <Label className="text-lg flex items-center"><Layers className="mr-2 opacity-70"/>Categories (Optional)</Label>
        <div className="mt-2 space-y-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ART_CATEGORIES.map(category => (
            <div key={category} className="flex items-center space-x-2 p-2 border rounded-md bg-card-foreground/5 hover:bg-card-foreground/10">
              <Checkbox
                id={`category-${category}`}
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => handleCategoryChange(category)}
              />
              <Label htmlFor={`category-${category}`} className="font-normal text-sm cursor-pointer">
                {category}
              </Label>
            </div>
          ))}
        </div>
        {errors.categories && <p className="text-destructive text-sm mt-1">{errors.categories.message}</p>}
      </div>
      
      <Button type="submit" className="w-full text-lg py-3" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="mr-2 animate-spin" /> : <Send className="mr-2" />}
        Create Post
      </Button>
    </form>
  );
}
