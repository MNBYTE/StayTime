import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Hourglass from "@/components/Hourglass";
import FailedAlert from "@/components/FailedAlert";
import PixelButton from "@/components/PixelButton";
import { useStayDetection } from "@/hooks/useStayDetection";
import { useAuth } from "@/contexts/AuthContext";
import { sessionsApi } from "@/lib/api";
import { useSoundEffects } from "@/hooks/useSoundEffects";

const CompetitivePlay = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshProfile } = useAuth();
  const [gameState, setGameState] = useState<"idle" | "playing" | "failed">("idle");
  const [failReason, setFailReason] = useState("");
  const [timeSpent, setTimeSpent] = useState(0);
  const [shouldSave, setShouldSave] = useState(false); 
  const startTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { playClick, playStart, playFail } = useSoundEffects();

  useEffect(() => { 
    if (!isAuthenticated) navigate("/competitive"); 
  }, [isAuthenticated, navigate]);

  const handleFail = useCallback(async (reason: string) => { 
    playFail("competitive");
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    
    let secondsSpent = 0;
    if (startTimeRef.current) {
      const endTime = Date.now();
      secondsSpent = Math.floor((endTime - startTimeRef.current) / 1000);
      setTimeSpent(secondsSpent);
    }
    
    // Save the session immediately on fail (for competitive mode)
    if (secondsSpent > 0 && user) {
      try {
        const result = await sessionsApi.complete(secondsSpent, "competitive");
        console.log("Session saved:", result);
        await refreshProfile();
      } catch (e) { 
        console.error("Failed to save session:", e);
        // Still show the alert, but indicate save failed
      }
    }
    
    setFailReason(reason);
    setGameState("failed");
    startTimeRef.current = null;
  }, [user, refreshProfile, playFail]);

  const { reset: resetDetection } = useStayDetection({ 
    isActive: gameState === "playing", 
    onFail: handleFail 
  });

  // Timer for competitive mode (infinite but records time)
  useEffect(() => {
    if (gameState === "playing" && startTimeRef.current) {
      timerIntervalRef.current = setInterval(() => {
        const currentTime = Date.now();
        const elapsed = Math.floor((currentTime - startTimeRef.current!) / 1000);
        setTimeSpent(elapsed);
      }, 100);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [gameState]);

  const handleStart = () => { 
    startTimeRef.current = Date.now();
    setTimeSpent(0);
    setShouldSave(false);
    resetDetection(); 
    playStart("competitive");
    setGameState("playing"); 
  };

  const handleReset = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    startTimeRef.current = null;
    navigate("/competitive");
  };

  // Function to handle "Continue" click - no need to save again, already saved on fail
  const handleContinue = () => {
    handleReset();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden theme-competitive">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20" />
      <div 
        className="fixed inset-0 pointer-events-none opacity-10" 
        style={{ 
          background: "radial-gradient(circle at 50% 50%, hsl(var(--primary)) 0%, transparent 40%)" 
        }} 
      />
      
      {/* Mode label */}
      <motion.div 
        className="absolute top-4 right-4 px-3 py-1 bg-primary/20 border-2 border-primary z-10"
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }}
      >
        <span className="text-pixel-xs uppercase tracking-wider text-foreground">
          Competitive
        </span>
      </motion.div>
      
      {/* Username display */}
      {user && (
        <motion.div 
          className="absolute top-4 left-4 px-3 py-1 border-2 border-border bg-card/50 backdrop-blur-sm z-10"
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }}
        >
          <span className="text-pixel-xs text-foreground font-pixel">
            {user.username}
          </span>
        </motion.div>
      )}
      
      {/* Main content */}
      <div className="flex flex-col items-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }} 
          className="mb-8"
        >
          <Hourglass 
            isRunning={gameState === "playing"} 
            failed={gameState === "failed"}
            size="lg" 
          />
        </motion.div>
        
        {/* Status text */}
        <motion.p 
          className="text-pixel-base mb-8 text-center text-foreground/80"
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }}
        >
          {gameState === "idle" ? "Stay focused. Your best time will be recorded." : "Stay present..."}
        </motion.p>
        
        {/* Start button */}
        {gameState === "idle" && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <PixelButton size="lg" onClick={handleStart}>
              Begin
            </PixelButton>
          </motion.div>
        )}
        
        {/* Playing indicator */}
        {gameState === "playing" && (
          <motion.div 
            className="flex items-center gap-2 mt-4"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
          >
            <div className="w-2 h-2 bg-primary animate-blink" />
            <span className="text-pixel-sm text-foreground/70 uppercase">
              Recording
            </span>
          </motion.div>
        )}
      </div>
      
      {/* Failed alert - Sessions are automatically saved on fail */}
      <FailedAlert 
        isOpen={gameState === "failed"} 
        onClose={handleContinue} 
        reason={failReason}
        timeSpent={timeSpent}
        mode="competitive"
        showWarning={false}
      />
    </div>
  );
};

export default CompetitivePlay;