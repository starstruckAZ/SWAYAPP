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

// New types for Artist Admin
export interface ArtistLink {
  id: string;
  name: string;
  url: string;
}

export interface ArtistProfile {
  name: string;
  profilePictureDataUrl?: string;
  links: ArtistLink[];
}
