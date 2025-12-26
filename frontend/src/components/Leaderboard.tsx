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
      return <Trophy className="w-5 h-5 text-[hsl(45,100%,50%)]" />;
    case 2:
      return <Medal className="w-5 h-5 text-[hsl(0,0%,75%)]" />;
    case 3:
      return <Award className="w-5 h-5 text-[hsl(30,70%,50%)]" />;
    default:
      return <span className="text-pixel-sm w-5 text-center">{rank}</span>;
  }
};

const Leaderboard = ({ entries, currentUser, isLoading }: LeaderboardProps) => {
  return (
    <div className="w-full max-w-md">
      <h3 className="text-pixel-lg font-pixel uppercase tracking-wider mb-4 text-center">
        Leaderboard
      </h3>
      
      <div className="border-4 border-border bg-card">
        {/* Header */}
        <div className="grid grid-cols-12 gap-2 p-3 bg-secondary border-b-4 border-border text-pixel-xs uppercase tracking-wider">
          <div className="col-span-2 text-center">#</div>
          <div className="col-span-6">Player</div>
          <div className="col-span-4 text-right">Best Time</div>
        </div>
        
        {/* Entries */}
        <div className="divide-y-2 divide-border max-h-[400px] overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center text-pixel-sm text-muted-foreground">
              Loading...
            </div>
          ) : entries.length === 0 ? (
            <div className="p-8 text-center text-pixel-sm text-muted-foreground">
              No entries yet. Be the first!
            </div>
          ) : (
            entries.map((entry, index) => (
              <motion.div
                key={entry.username + entry.rank}
                className={`grid grid-cols-12 gap-2 p-3 items-center ${
                  entry.is_current_user || entry.username === currentUser
                    ? "bg-primary/10 border-l-4 border-l-primary" 
                    : ""
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <div className="col-span-2 flex justify-center">
                  {getRankIcon(entry.rank)}
                </div>
                <div className="col-span-6 text-pixel-sm truncate">
                  {entry.username}
                  {(entry.is_current_user || entry.username === currentUser) && (
                    <span className="text-primary ml-1">(you)</span>
                  )}
                </div>
                <div className="col-span-4 text-pixel-sm text-right text-accent">
                  {formatTime(entry.highest_session_seconds)}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
