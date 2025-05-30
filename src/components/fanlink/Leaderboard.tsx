
"use client";

import type { Fan } from "@/lib/types"; // Fan type is now more specific
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface LeaderboardProps {
  fans: Fan[]; // Expecting array of Fan objects (which include id, username, points, role)
  currentFanId?: string;
}

export function Leaderboard({ fans, currentFanId }: LeaderboardProps) {
  // Ensure we are only dealing with fans and sort them
  const sortedFans = [...fans]
    .filter(fan => fan.role === 'fan') // Explicitly filter for fans if the list might contain other user types
    .sort((a, b) => b.points - a.points);

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-2xl">
          <Trophy className="w-6 h-6 mr-2 text-primary" />
          Top Fans
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedFans.length === 0 ? (
          <p className="text-muted-foreground text-center">Be the first on the leaderboard!</p>
        ) : (
          <ul className="space-y-3">
            {sortedFans.slice(0, 5).map((fan, index) => (
              <li
                key={fan.id}
                className={`flex items-center justify-between p-3 rounded-md ${
                  fan.id === currentFanId ? "bg-primary/20 border border-primary" : "bg-card-foreground/5"
                }`}
              >
                <div className="flex items-center">
                  <span className="text-lg font-medium mr-3 w-6 text-center">
                    {index + 1}.
                  </span>
                  <Avatar className="h-9 w-9 mr-3">
                    {/* Use username for placeholder generation if available */}
                    <AvatarImage src={`https://placehold.co/40x40.png?text=${fan.username.substring(0,1).toUpperCase()}`} alt={fan.username} data-ai-hint="profile avatar"/>
                    <AvatarFallback>{fan.username.substring(0, 1).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="text-lg">{fan.username}</span>
                </div>
                <div className="flex items-center text-lg font-semibold text-primary">
                  {fan.points}
                  <Star className="w-5 h-5 ml-1 text-yellow-400 fill-yellow-400" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
