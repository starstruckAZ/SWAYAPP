
"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle, Search as SearchIcon } from 'lucide-react';
import type { ArtistProfile } from '@/lib/types';

const ARTIST_PROFILE_BASE_KEY = "sway-artistProfile";

export function SearchArtists() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ArtistProfile[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setIsDropdownOpen(false);
      return;
    }

    const fetchAndFilterArtists = () => {
      if (typeof window === 'undefined') return;
      const profiles: ArtistProfile[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(ARTIST_PROFILE_BASE_KEY)) {
          try {
            const item = localStorage.getItem(key);
            if (item) {
              profiles.push(JSON.parse(item) as ArtistProfile);
            }
          } catch (error) {
            console.error("Failed to parse artist profile from local storage", error);
          }
        }
      }

      const filtered = profiles.filter(profile =>
        profile.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
      setIsDropdownOpen(filtered.length > 0 && searchQuery.trim() !== '');
    };

    const timerId = setTimeout(() => {
      fetchAndFilterArtists();
    }, 300); // 300ms delay

    return () => clearTimeout(timerId);
  }, [searchQuery]);

  const handleFocus = () => {
    if (searchQuery.trim() !== '' && searchResults.length > 0) {
      setIsDropdownOpen(true);
    }
  };

  return (
    <div className="relative" ref={searchContainerRef}>
      <div className="relative flex items-center">
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder="Search artists..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={handleFocus}
          className="pl-10 pr-4 py-2 h-9 w-full md:w-64 bg-muted border-transparent focus:bg-background focus:border-primary transition-all"
        />
      </div>
      {isDropdownOpen && searchResults.length > 0 && (
        <div className="absolute z-50 mt-1 w-full md:w-64 rounded-md bg-popover shadow-lg border max-h-60 overflow-y-auto">
          <ul className="py-1">
            {searchResults.map(artist => (
              <li key={artist.artistId}>
                <Link
                  href={`/artist/${artist.artistId}`}
                  className="flex items-center px-3 py-2 hover:bg-accent text-sm text-popover-foreground"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setSearchQuery(''); 
                  }}
                >
                  <Avatar className="w-7 h-7 mr-2 border">
                    <AvatarImage src={artist.profilePictureDataUrl} alt={artist.name} data-ai-hint="artist profile" />
                    <AvatarFallback className="text-xs">
                      {artist.name?.substring(0, 1).toUpperCase() || <UserCircle size={12} />}
                    </AvatarFallback>
                  </Avatar>
                  {artist.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
