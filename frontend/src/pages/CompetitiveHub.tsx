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
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8 relative overflow-hidden theme-competitive">
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20" />
      <div className="fixed inset-0 pointer-events-none opacity-10" style={{ background: "radial-gradient(circle at 50% 30%, hsl(var(--primary)) 0%, transparent 50%)" }} />
      
      <motion.button onClick={() => navigate("/select-mode")} className="absolute top-4 left-4 p-2 hover:bg-foreground/5 flex items-center gap-2 z-10" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <ArrowLeft className="w-5 h-5" /><span className="text-pixel-sm">Back</span>
      </motion.button>
      
      <motion.div className="absolute top-4 right-4 px-3 py-1 bg-primary/20 border-2 border-primary z-10" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
        <span className="text-pixel-xs uppercase tracking-wider pixel-glow">Competitive</span>
      </motion.div>
      
      <motion.h1 className="text-pixel-2xl font-pixel uppercase tracking-widest mt-16 mb-8 text-center pixel-glow" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>Competitive</motion.h1>
      
      {isAuthenticated && user && (
        <motion.div className="w-full max-w-4xl flex flex-col lg:flex-row gap-8 items-start justify-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <UserProfile user={user} stats={userStats ? { total_sessions: userStats.sessions.total, total_time: userStats.sessions.total_time } : undefined} onLogout={handleLogout} />
          <div className="flex-1 w-full lg:w-auto">
            <div className="flex justify-end mb-2">
              <button onClick={fetchData} className="p-2 hover:bg-foreground/10"><RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} /></button>
            </div>
            <Leaderboard entries={leaderboard} currentUser={user.username} isLoading={isLoadingData} />
          </div>
        </motion.div>
      )}
      
      {isAuthenticated && user && (
        <motion.div className="mt-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <PixelButton size="lg" onClick={() => navigate("/competitive/play")}>Start Session</PixelButton>
        </motion.div>
      )}
      
      {authLoading && <div className="text-pixel-base text-muted-foreground">Loading...</div>}
      
      <AuthModal isOpen={showAuth} onClose={() => { if (!isAuthenticated) navigate("/select-mode"); setShowAuth(false); }} onSuccess={handleAuthSuccess} />
    </div>
  );
};

export default CompetitiveHub;
