import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Hourglass from "@/components/Hourglass";
import PixelButton from "@/components/PixelButton";
import FailedAlert from "@/components/FailedAlert";
import SuccessScreen from "@/components/SuccessScreen";
import TimeSelectionModal from "@/components/TimeSelectionModal";
import { useStayDetection } from "@/hooks/useStayDetection";
import { useSoundEffects } from "@/hooks/useSoundEffects";

const ChallengeMode = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<"idle" | "selecting" | "playing" | "failed" | "success">("idle");
  const [failReason, setFailReason] = useState("");
  const [duration, setDuration] = useState(300); // Default 5 minutes
  const [timeSpent, setTimeSpent] = useState(0);
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { playStart, playFail, playSuccess } = useSoundEffects();

  const handleComplete = useCallback(() => {
    playSuccess();
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setGameState("success");

  }, [playSuccess]);

  const handleFail = useCallback((reason: string) => {
    playFail("challenge");
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    
    if (startTimeRef.current) {
      const endTime = Date.now();
      const secondsSpent = Math.floor((endTime - startTimeRef.current) / 1000);
      setTimeSpent(secondsSpent);
    }
    
    setFailReason(reason);
    setGameState("failed");
    startTimeRef.current = null;
  }, [playFail]);

  const { reset: resetDetection } = useStayDetection({
    isActive: gameState === "playing",
    onFail: handleFail,
  });

  // Timer logic for challenge mode
  useEffect(() => {
    if (gameState === "playing" && startTimeRef.current && duration > 0) {
      timerIntervalRef.current = setInterval(() => {
        const currentTime = Date.now();
        const elapsed = Math.floor((currentTime - startTimeRef.current!) / 1000);
        setTimeSpent(elapsed);
        
        // Calculate progress (0 to 1)
        const newProgress = Math.min(elapsed / duration, 1);
        setProgress(newProgress);
        
        // Check if completed
        if (elapsed >= duration) {
          handleComplete();
        }
      }, 100);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [gameState, duration, handleComplete]);

const handleSelectTime = useCallback((seconds: number) => {
  // Set all state first
  setDuration(seconds);
  startTimeRef.current = Date.now();
  setTimeSpent(0);
  setProgress(0);
  resetDetection();
  playStart("challenge");
  // Set playing state first
  setGameState("playing");
  
  // Then close modal after a tiny delay
  setTimeout(() => {
    setGameState("playing"); // Ensure we're still in playing state
  }, 10);
}, [resetDetection, playStart]);

  const handleReset = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    startTimeRef.current = null;
    setTimeSpent(0);
    setProgress(0);
    resetDetection();
    setGameState("idle");
  };

  // Calculate dim opacity based on progress (starts dimming after 50%)
  const dimOpacity = gameState === "playing" && progress > 0.5 
    ? Math.min((progress - 0.5) * 1.4, 0.9) // Max 70% dim
    : 0;

  if (gameState === "success") {
    return <SuccessScreen  mode="challenge" duration={duration} message="You met the Goal!" />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 relative overflow-hidden theme-challenge">
      {/* Dim overlay */}
      <motion.div
        className="fixed inset-0 bg-black pointer-events-none z-20"
        animate={{ opacity: dimOpacity }}
        transition={{ duration: 2 }}
      />
      
      {/* Scanlines */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-10 z-10" />
      
      {/* Back button */}
      {gameState === "idle" && (
        <motion.button
          onClick={() => navigate("/select-mode")}
          className="absolute top-4 left-4 p-2 hover:bg-foreground/5 transition-colors flex items-center gap-2 z-30"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
          <span className="text-pixel-sm text-foreground">Back</span>
        </motion.button>
      )}
      
      {/* Mode label */}
      <motion.div
        className="absolute top-4 right-4 px-3 py-1 bg-primary/20 border-2 border-primary z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <span className="text-pixel-xs uppercase tracking-wider text-foreground">Challenge</span>
      </motion.div>
      
      {/* Main content */}
      <div className="flex flex-col items-center relative z-30">
        {/* Hourglass */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Hourglass 
            progress={progress} 
            mode="challenge"
            isRunning={gameState === "playing"} 
            failed={gameState === "failed"}
            size="lg" 
          />
        </motion.div>
        
        {/* Status text - Fixed contrast */}
        <motion.p
          className="text-pixel-base mb-8 text-center"
          style={{ 
            color: progress >= 0.5 
              ? "hsl(var(--foreground) / 0.9)" // Brighter when dark
              : "hsl(var(--foreground) / 0.8)" 
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {gameState === "idle" && "Set your time goal and embrace the challenge."}
          {gameState === "playing" && progress < 0.5 && "Stay present..."}
          {gameState === "playing" && progress >= 0.5 && "Darkness approaches..."}
        </motion.p>
        
        {/* Start button */}
        {gameState === "idle" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <PixelButton size="lg" onClick={() => setGameState("selecting")}>
              Set Goal
            </PixelButton>
          </motion.div>
        )}
        
        {/* Playing indicator - Hidden timer as requested */}
        {gameState === "playing" && (
          <motion.div
            className="flex items-center gap-2 mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-2 h-2 bg-primary animate-blink" />
            <span className="text-pixel-sm text-muted-foreground uppercase">
              In Progress
            </span>
          </motion.div>
        )}
      </div>
      
      {/* Time selection modal */}
      <TimeSelectionModal
        isOpen={gameState === "selecting"}
        onClose={() => setGameState("idle")}
        onSelect={handleSelectTime}
      />
      
      {/* Failed alert with time spent and goal */}
      <FailedAlert
        isOpen={gameState === "failed"}
        onClose={handleReset}
        reason={failReason}
        timeSpent={timeSpent}
        targetTime={duration}
        mode="challenge"
      />
    </div>
  );
};

export default ChallengeMode;