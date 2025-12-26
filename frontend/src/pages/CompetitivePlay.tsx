import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Hourglass from "@/components/Hourglass";
import FailedAlert from "@/components/FailedAlert";
import SuccessScreen from "@/components/SuccessScreen";
import PixelButton from "@/components/PixelButton";
import { useStayDetection } from "@/hooks/useStayDetection";
import { useTimer } from "@/hooks/useTimer";
import { useAuth } from "@/contexts/AuthContext";
import { sessionsApi } from "@/lib/api";

const COMPETITIVE_DURATION = 120;

const CompetitivePlay = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshProfile } = useAuth();
  const [gameState, setGameState] = useState<"idle" | "playing" | "failed" | "success">("idle");
  const [failReason, setFailReason] = useState("");
  const [recordMessage, setRecordMessage] = useState("");

  useEffect(() => { if (!isAuthenticated) navigate("/competitive"); }, [isAuthenticated, navigate]);

  const handleComplete = useCallback(async () => {
    try {
      const result = await sessionsApi.complete(COMPETITIVE_DURATION, "competitive");
      setRecordMessage(result.message);
      await refreshProfile();
    } catch (e) { console.error(e); }
    setGameState("success");
  }, [refreshProfile]);

  const handleFail = useCallback((reason: string) => { setFailReason(reason); setGameState("failed"); }, []);

  const { reset: resetDetection } = useStayDetection({ isActive: gameState === "playing", onFail: handleFail });
  const { progress, elapsed, reset: resetTimer } = useTimer({ duration: COMPETITIVE_DURATION, onComplete: handleComplete, isRunning: gameState === "playing" });

  const handleStart = () => { resetTimer(); resetDetection(); setGameState("playing"); };
  const handleReset = async () => {
    if (elapsed >= 5) { try { await sessionsApi.complete(Math.floor(elapsed), "competitive"); } catch (e) { console.error(e); } }
    navigate("/competitive");
  };

  if (gameState === "success") return <div className="theme-competitive"><SuccessScreen duration={COMPETITIVE_DURATION} mode="competitive" message={recordMessage} /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden theme-competitive">
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20" />
      <div className="fixed inset-0 pointer-events-none opacity-10" style={{ background: "radial-gradient(circle at 50% 50%, hsl(var(--primary)) 0%, transparent 40%)" }} />
      
      <motion.div className="absolute top-4 right-4 px-3 py-1 bg-primary/20 border-2 border-primary z-10" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
        <span className="text-pixel-xs uppercase tracking-wider pixel-glow">Competitive</span>
      </motion.div>
      
      {user && <motion.div className="absolute top-4 left-4 px-3 py-1 border-2 border-border" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}><span className="text-pixel-xs">{user.username}</span></motion.div>}
      
      <div className="flex flex-col items-center relative z-10">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
          <Hourglass progress={progress} isRunning={gameState === "playing"} size="lg" />
        </motion.div>
        
        <motion.p className="text-pixel-base text-muted-foreground mb-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {gameState === "idle" ? "Your time will be recorded." : "Stay present..."}
        </motion.p>
        
        {gameState === "idle" && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><PixelButton size="lg" onClick={handleStart}>Begin</PixelButton></motion.div>}
        {gameState === "playing" && <motion.div className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="w-2 h-2 bg-primary animate-blink" /><span className="text-pixel-sm text-muted-foreground uppercase pixel-glow">Recording</span></motion.div>}
      </div>
      
      <FailedAlert isOpen={gameState === "failed"} onClose={handleReset} reason={failReason} />
    </div>
  );
};

export default CompetitivePlay;
