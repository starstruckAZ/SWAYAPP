
export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: 'fan' | 'artist';
  password?: string; // Insecure: For prototype only
}

export interface Fan extends UserAccount {
  role: 'fan';
  points: number;
  subscriptions?: { artistId: string; subscribedDate: number; }[];
}

export interface Artist extends UserAccount {
  role: 'artist';
}

export type AppUser = Fan | Artist;

export interface StreamingPlatform {
  name: string;
  url: string;
  icon: React.ReactNode;
  points: number;
}

export interface ArtistLink {
  id: string;
  name: string;
  url: string;
}

export interface ThirdPartyPaymentLink {
  id: string;
  platform: string;
  url: string;
}

export interface ArtistProfile {
  artistId: string; // Links to UserAccount id
  name: string; // This is the display name, could be different from username
  bio?: string; // Artist's biography
  profilePictureDataUrl?: string;
  links: ArtistLink[];
  followers: string[]; // Array of fan UserAccount ids
  subscriptionTier?: {
    price: number;
    description: string; // Description of what the subscription tier offers
  };
  subscribers?: string[]; // Array of fan UserAccount ids
  thirdPartyPaymentLinks?: ThirdPartyPaymentLink[];
}

export interface Comment {
  id:string;
  postId: string;
  fanId: string;
  fanName: string;
  text: string;
  timestamp: number;
}

export const ART_CATEGORIES = [
  "Music", 
  "Painting", 
  "Video", 
  "Photography", 
  "Comedy", 
  "Erotic Art", 
  "Digital Art", 
  "Performance Art",
  "Writing", 
  "Crafts",
  "Dance",
  "Sculpture",
  "Other"
] as const;

export type ArtCategory = typeof ART_CATEGORIES[number];

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // Array of fan UserAccount ids
}

export interface Poll {
  question: string;
  options: PollOption[];
}

export interface Post {
  id: string;
  artistId: string; // Links to UserAccount id
  artistName: string; // Display name of the artist at time of posting
  artistProfilePictureUrl?: string;
  message: string;
  photoDataUrl?: string;
  timestamp: number;
  likes: string[]; // Array of fan UserAccount ids who liked the post
  comments: Comment[];
  hashtags?: string[];
  categories?: ArtCategory[];
  poll?: Poll;
}

export type NewsCategory = 
  | "Film" 
  | "TV" 
  | "Music" 
  | "Celebrity" 
  | "Gaming" 
  | "Pop Culture" 
  | "Art" 
  | "Comedy" 
  | "Photography" 
  | "Tech" 
  | "Business";

export interface NewsItem {
  id: string;
  headline: string;
  sourceName: string;
  sourceUrl: string; // Link to the news source's main page
  articleUrl: string; // Link to the specific article
  thumbnailUrl: string;
  category: NewsCategory;
  timestamp: number; // For potential sorting
  description?: string; // Short description or snippet
  dataAiHint?: string; // For placeholder image generation
}
