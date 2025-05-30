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
