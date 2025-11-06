
"use client";

import { useState, useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { generateSocialPost, type GenerateSocialPostInput } from "@/ai/flows/generate-social-post";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, Upload, Loader2, AlertTriangle, Wand2 } from "lucide-react";
import Image from "next/image";

const formSchema = z.object({
  songLyrics: z.string().min(10, "Lyrics must be at least 10 characters long."),
  recentPhoto: z.any().optional() // Changed from z.instanceof(FileList)
    .refine(files => files === undefined || files.length === 0 || files.length <= 1, "Only one photo is allowed.")
    .refine(files => files === undefined || files.length === 0 || files?.[0]?.type.startsWith("image/"), "Only image files are allowed."),
});

type FormData = z.infer<typeof formSchema>;

interface AIPostIdeaGeneratorProps {
  artistName: string;
  fanEngagementPoints: number;
}

export function AIPostIdeaGenerator({ artistName, fanEngagementPoints }: AIPostIdeaGeneratorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [postIdeas, setPostIdeas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const photoFile = watch("recentPhoto");

  useEffect(() => {
    if (photoFile && photoFile.length > 0) {
      const file = photoFile[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(null);
    }
  }, [photoFile]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setIsLoading(true);
    setError(null);
    setPostIdeas([]);

    let photoDataUri = "data:image/png;base64,"; // Default empty image if none provided
    if (data.recentPhoto && data.recentPhoto.length > 0) {
        const file = data.recentPhoto[0];
        photoDataUri = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    } else {
      // Use a placeholder if no image is uploaded.
      // This is a transparent 1x1 pixel PNG.
      photoDataUri = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
    }


    const input: GenerateSocialPostInput = {
      artistName,
      songLyrics: data.songLyrics,
      fanEngagementPoints,
      recentPhotoDataUri: photoDataUri,
    };

    try {
      const result = await generateSocialPost(input);
      setPostIdeas(result.postIdeas);
      toast({ title: "Success!", description: "New post ideas generated." });
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(`Failed to generate post ideas: ${errorMessage}`);
      toast({ variant: "destructive", title: "Error", description: "Failed to generate post ideas." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-2xl">
          <Wand2 className="w-6 h-6 mr-2 text-primary" />
          AI Post Idea Generator
        </CardTitle>
        <CardDescription>
          Get creative social media post ideas based on your lyrics, a photo, and fan engagement.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="songLyricsPost" className="text-lg">Song Lyrics</Label>
            <Textarea
              id="songLyricsPost"
              {...register("songLyrics")}
              placeholder="Enter some lyrics..."
              className="mt-1 min-h-[100px]"
              aria-invalid={errors.songLyrics ? "true" : "false"}
            />
            {errors.songLyrics && <p className="text-destructive text-sm mt-1">{errors.songLyrics.message}</p>}
          </div>

          <div>
            <Label htmlFor="recentPhotoPost" className="text-lg">Recent Photo (Optional)</Label>
            <Input
              id="recentPhotoPost"
              type="file"
              accept="image/*"
              {...register("recentPhoto")}
              className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              aria-invalid={errors.recentPhoto ? "true" : "false"}
            />
             {errors.recentPhoto && <p className="text-destructive text-sm mt-1">{errors.recentPhoto.message as string}</p>}
            {photoPreview && (
              <div className="mt-2">
                <Image src={photoPreview} alt="Photo preview" width={100} height={100} className="rounded-md object-cover" data-ai-hint="artist photo"/>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch space-y-4">
          <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Lightbulb className="mr-2 h-5 w-5" />
            )}
            Generate Ideas
          </Button>

          {error && (
            <div className="text-destructive p-3 bg-destructive/10 rounded-md flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}

          {postIdeas.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="text-xl font-semibold">Generated Ideas:</h3>
              <ul className="list-disc list-inside space-y-2 p-4 bg-muted/50 rounded-md">
                {postIdeas.map((idea, index) => (
                  <li key={index} className="text-foreground/90">{idea}</li>
                ))}
              </ul>
               <Button variant="outline" onClick={() => { setPostIdeas([]); reset(); setPhotoPreview(null); }} className="w-full">
                Clear Ideas & Form
              </Button>
            </div>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
