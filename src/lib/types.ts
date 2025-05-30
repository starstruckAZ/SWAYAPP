export interface Fan {
  id: string;
  name: string;
  points: number;
}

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

export interface ArtistProfile {
  name: string;
  profilePictureDataUrl?: string;
  links: ArtistLink[];
  followers: string[]; // Array of fan IDs
}

// New types for Posts, Comments, and Likes
export interface Comment {
  id: string; // Unique ID for the comment
  postId: string; // ID of the post this comment belongs to
  fanId: string; // ID of the fan who made the comment
  fanName: string; // Name of the fan
  text: string; // Content of the comment
  timestamp: number; // Unix timestamp of when the comment was made
}

export interface Post {
  id: string; // Unique ID for the post
  artistName: string; // Name of the artist at the time of posting
  artistProfilePictureUrl?: string; // Profile picture of the artist at the time of posting
  message: string; // Text message of the post
  photoDataUrl?: string; // Optional photo for the post (as data URI)
  timestamp: number; // Unix timestamp of when the post was created
  likes: string[]; // Array of fanIds who liked the post
  comments: Comment[]; // Array of Comment objects
}
