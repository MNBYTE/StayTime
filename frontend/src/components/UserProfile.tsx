import { motion } from "framer-motion";
import { User as UserIcon, Clock, Zap, LogOut, Trophy } from "lucide-react";
import PixelButton from "./PixelButton";
import type { User } from "@/lib/api";

interface UserProfileProps {
  user: User;
  stats?: {
    total_sessions: number;
    total_time: number;
  };
  onLogout: () => void;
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

const UserProfile = ({ user, stats, onLogout }: UserProfileProps) => {
  return (
    <motion.div 
      className="h-full border-4 border-border bg-card flex flex-col"
      style={{ boxShadow: "6px 6px 0 hsl(var(--foreground) / 0.1)" }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="p-6 pb-4 border-b-2 border-border">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary flex items-center justify-center">
            <UserIcon className="w-8 h-8 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-pixel-lg font-pixel uppercase tracking-wider text-foreground truncate">
              {user.username}
            </h3>
            <p className="text-pixel-xs text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </div>
      </div>
      
      {/* Stats */}
      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-accent" />
            <span className="text-pixel-sm text-foreground">Best Session</span>
          </div>
          <span className="text-pixel-base text-accent font-bold font-pixel">
            {formatTime(user.highest_session_seconds || 0)}
          </span>
        </div>
        
        {stats && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-pixel-sm text-foreground">Sessions</span>
              </div>
              <span className="text-pixel-base font-bold text-foreground font-pixel">
                {stats.total_sessions}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-pixel-sm text-foreground">Total Time</span>
              </div>
              <span className="text-pixel-base font-bold text-foreground font-pixel">
                {formatTime(stats.total_time)}
              </span>
            </div>
          </>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="text-pixel-sm text-foreground">Rank</span>
          </div>
          <span className="text-pixel-base font-bold text-foreground font-pixel">
            {user.rank ? `#${user.rank}` : "Unranked"}
          </span>
        </div>
        
        {user.in_top_100 && (
          <div className="text-center py-2 bg-primary/20 border-2 border-primary mt-4">
            <span className="text-pixel-xs text-primary uppercase tracking-wider">
              🏆 Top 100 Player
            </span>
          </div>
        )}
      </div>
      
      {/* Logout Button */}
      <div className="p-6 pt-4 border-t-2 border-border">
        <PixelButton 
          variant="ghost" 
          size="sm" 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </PixelButton>
      </div>
    </motion.div>
  );
};

export default UserProfile;