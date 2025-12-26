import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, RefreshCw } from "lucide-react";
import PixelButton from "@/components/PixelButton";
import AuthModal from "@/components/AuthModal";
import Leaderboard from "@/components/Leaderboard";
import UserProfile from "@/components/UserProfile";
import { useAuth } from "@/contexts/AuthContext";
import { leaderboardApi, type LeaderboardEntry, type UserStats } from "@/lib/api";

const CompetitiveHub = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading, logout, refreshProfile } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const res = await leaderboardApi.get(20);
      setLeaderboard(res.leaderboard);
      if (isAuthenticated) {
        try {
          const statsRes = await leaderboardApi.getMyStats();
          setUserStats(statsRes.stats);
        } catch (e) { console.error(e); }
      }
    } catch (e) { console.error(e); }
    setIsLoadingData(false);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) setShowAuth(true);
      else fetchData();
    }
  }, [authLoading, isAuthenticated, fetchData]);

  const handleAuthSuccess = () => { setShowAuth(false); refreshProfile(); fetchData(); };
  const handleLogout = () => { logout(); navigate("/select-mode"); };

  return (
    <div className="h-auto lg:h-screen bg-background flex flex-col px-4 relative overflow-hidden theme-competitive">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20 z-0" />
      <div 
        className="fixed inset-0 pointer-events-none opacity-5 z-0" 
        style={{ 
          background: "radial-gradient(circle at 50% 30%, hsl(var(--primary)) 0%, transparent 70%)" 
        }} 
      />
      
      {/* Header */}
      <div className="relative z-10 pt-4">
        <motion.button 
          onClick={() => navigate("/select-mode")} 
          className="absolute top-4 left-4 p-2 hover:bg-foreground/10 flex items-center gap-2 transition-colors"
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
          <span className="text-pixel-sm text-foreground">Back</span>
        </motion.button>
        
        <motion.div 
          className="absolute top-4 right-4 px-3 py-1 bg-primary/20 border-2 border-primary"
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }}
        >
          <span className="text-pixel-xs uppercase tracking-wider text-foreground">Competitive</span>
        </motion.div>
        
        <motion.h1 
          className="text-pixel-2xl font-pixel uppercase tracking-widest mt-16 mb-8 text-center"
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
        >
          Competitive
        </motion.h1>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 w-full max-w-6xl mx-auto pb-8 overflow-hidden">
        {isAuthenticated && user ? (
          <motion.div 
            className="h-full flex flex-col lg:flex-row gap-6 lg:gap-8"
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2 }}
          >
            {/* Left Column - User Profile */}
            <div className="lg:w-1/3 h-full">
              <UserProfile 
                user={user} 
                stats={userStats ? { 
                  total_sessions: userStats.sessions.total, 
                  total_time: userStats.sessions.total_time 
                } : undefined} 
                onLogout={handleLogout} 
              />
            </div>
            
            {/* Right Column - Leaderboard */}
            <div className="lg:w-2/3 h-full flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-pixel-lg font-pixel uppercase tracking-wider text-foreground">
                  Leaderboard
                </h2>
                <button 
                  onClick={fetchData} 
                  className="p-2 hover:bg-foreground/10 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 text-foreground ${isLoadingData ? 'animate-spin' : ''}`} />
                </button>
              </div>
              
              <div className="flex-1 overflow-hidden">
                <Leaderboard 
                  entries={leaderboard} 
                  currentUser={user.username} 
                  isLoading={isLoadingData} 
                />
              </div>
              
              {/* Start Session Button */}
              <motion.div 
                className="mt-6 flex justify-center"
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: 0.4 }}
              >
                <PixelButton size="lg" onClick={() => navigate("/competitive/play")}>
                  Start Session
                </PixelButton>
              </motion.div>
            </div>
          </motion.div>
        ) : authLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-pixel-base text-foreground">Loading...</div>
          </div>
        ) : null}
      </div>
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuth} 
        onClose={() => { 
          if (!isAuthenticated) navigate("/select-mode"); 
          setShowAuth(false); 
        }} 
        onSuccess={handleAuthSuccess} 
      />
    </div>
  );
};

export default CompetitiveHub;