import { motion } from "framer-motion";
import { Trophy, Medal, Award } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/api";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUser?: string;
  isLoading?: boolean;
}

const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Trophy className="w-5 h-5 text-yellow-500" />;
    case 2:
      return <Medal className="w-5 h-5 text-gray-400" />;
    case 3:
      return <Award className="w-5 h-5 text-orange-500" />;
    default:
      return <span className="text-pixel-sm w-5 text-center text-foreground">{rank}</span>;
  }
};

const Leaderboard = ({ entries, currentUser, isLoading }: LeaderboardProps) => {
  return (
    <div className="h-full flex flex-col border-4 border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-12 gap-2 p-3 bg-secondary border-b-4 border-border">
        <div className="col-span-2 text-center">
          <span className="text-pixel-xs uppercase tracking-wider text-foreground">#</span>
        </div>
        <div className="col-span-6">
          <span className="text-pixel-xs uppercase tracking-wider text-foreground">Player</span>
        </div>
        <div className="col-span-4 text-right">
          <span className="text-pixel-xs uppercase tracking-wider text-foreground">Best Time</span>
        </div>
      </div>
      
      {/* Entries - Scrollable area */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-pixel-sm text-muted-foreground">Loading...</div>
          </div>
        ) : entries.length === 0 ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-pixel-sm text-muted-foreground text-center">
              No entries yet.<br />Be the first!
            </div>
          </div>
        ) : (
          <div className="divide-y-2 divide-border">
            {entries.map((entry, index) => (
              <motion.div
                key={entry.username + entry.rank}
                className={`grid grid-cols-12 gap-2 p-3 items-center ${
                  entry.is_current_user || entry.username === currentUser
                    ? "bg-primary/20 border-l-4 border-l-primary" 
                    : ""
                }`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
              >
                <div className="col-span-2 flex justify-center">
                  {getRankIcon(entry.rank)}
                </div>
                <div className="col-span-6">
                  <div className="text-pixel-sm truncate text-foreground">
                    {entry.username}
                    {(entry.is_current_user || entry.username === currentUser) && (
                      <span className="text-primary ml-1">(you)</span>
                    )}
                  </div>
                </div>
                <div className="col-span-4 text-right">
                  <div className="text-pixel-sm text-accent font-pixel">
                    {formatTime(entry.highest_session_seconds)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;