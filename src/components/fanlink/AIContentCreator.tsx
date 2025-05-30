
"use client";

import { useState, useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { generateContent, type GenerateContentInput } from "@/ai/flows/generate-content-from-lyrics-and-photo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Feather, Upload, Loader2, AlertTriangle, FileText } from "lucide-react";
import Image from "next/image";

const formSchema = z.object({
  lyrics: z.string().min(10, "Lyrics must be at least 10 characters long."),
  photo: z.any() // Changed from z.instanceof(FileList)
    .refine(files => files && files.length > 0, "A photo is required.")
    .refine(files => files?.[0]?.type.startsWith("image/"), "Only image files are allowed."),
});

type FormData = z.infer<typeof formSchema>;

interface AIContentCreatorProps {
  artistName: string;
}

export function AIContentCreator({ artistName }: AIContentCreatorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const photoFile = watch("photo");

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
    setGeneratedContent(null);

    if (!data.photo || data.photo.length === 0) {
      setError("Photo is required.");
      setIsLoading(false);
      return;
    }

    const file = data.photo[0];
    const photoDataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const input: GenerateContentInput = {
      lyrics: data.lyrics,
      photoDataUri,
      artistName,
    };

    try {
      const result = await generateContent(input);
      setGeneratedContent(result.content);
      toast({ title: "Success!", description: "Content generated successfully." });
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(`Failed to generate content: ${errorMessage}`);
      toast({ variant: "destructive", title: "Error", description: "Failed to generate content." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-2xl">
          <FileText className="w-6 h-6 mr-2 text-primary" />
          AI Content Creator
        </CardTitle>
        <CardDescription>
          Generate social media content based on your lyrics and an uploaded photo.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="lyricsContent" className="text-lg">Lyrics</Label>
            <Textarea
              id="lyricsContent"
              {...register("lyrics")}
              placeholder="Enter lyrics for content generation..."
              className="mt-1 min-h-[100px]"
              aria-invalid={errors.lyrics ? "true" : "false"}
            />
            {errors.lyrics && <p className="text-destructive text-sm mt-1">{errors.lyrics.message}</p>}
          </div>

          <div>
            <Label htmlFor="photoContent" className="text-lg">Photo</Label>
            <Input
              id="photoContent"
              type="file"
              accept="image/*"
              {...register("photo")}
              className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              aria-invalid={errors.photo ? "true" : "false"}
            />
            {errors.photo && <p className="text-destructive text-sm mt-1">{errors.photo.message as string}</p>}
             {photoPreview && (
              <div className="mt-2">
                <Image src={photoPreview} alt="Photo preview" width={100} height={100} className="rounded-md object-cover" data-ai-hint="song inspiration"/>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch space-y-4">
          <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Feather className="mr-2 h-5 w-5" />
            )}
            Create Content
          </Button>
          
          {error && (
            <div className="text-destructive p-3 bg-destructive/10 rounded-md flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}

          {generatedContent && (
            <div className="mt-6 space-y-3">
              <h3 className="text-xl font-semibold">Generated Content:</h3>
              <div className="p-4 bg-muted/50 rounded-md whitespace-pre-wrap text-foreground/90">
                {generatedContent}
              </div>
              <Button variant="outline" onClick={() => { setGeneratedContent(null); reset(); setPhotoPreview(null); }} className="w-full">
                Clear Content & Form
              </Button>
            </div>
          )}
        </CardFooter>
      </form>
    </Card>
  );
}
