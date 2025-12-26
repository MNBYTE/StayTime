import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Hourglass from "@/components/Hourglass";
import PixelButton from "@/components/PixelButton";
import FailedAlert from "@/components/FailedAlert";
import { useStayDetection } from "@/hooks/useStayDetection";

const CasualMode = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<"idle" | "playing" | "failed">("idle");
  const [failReason, setFailReason] = useState("");
  const [timeSpent, setTimeSpent] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleFail = useCallback((reason: string) => {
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
  }, []);

  const { reset: resetDetection } = useStayDetection({
    isActive: gameState === "playing",
    onFail: handleFail,
  });

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setTimeSpent(0);
    resetDetection();
    setGameState("playing");
  };

  const handleReset = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    startTimeRef.current = null;
    setTimeSpent(0);
    resetDetection();
    setGameState("idle");
  };

  // Track time internally (but don't display it)
  useEffect(() => {
    if (gameState === "playing") {
      timerIntervalRef.current = setInterval(() => {
        if (startTimeRef.current) {
          const currentTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
          // Update state internally, but DON'T display it
          setTimeSpent(currentTime);
        }
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [gameState]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Scanlines */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20" />
      
      {/* Back button - only show when idle */}
      {gameState === "idle" && (
        <motion.button
          onClick={() => navigate("/select-mode")}
          className="absolute top-4 left-4 p-2 hover:bg-foreground/5 transition-colors flex items-center gap-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-pixel-sm">Back</span>
        </motion.button>
      )}
      
      {/* Mode label */}
      <motion.div
        className="absolute top-4 right-4 px-3 py-1 bg-accent/20 border-2 border-accent"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <span className="text-pixel-xs uppercase tracking-wider">Casual</span>
      </motion.div>
      
      {/* Main content */}
      <div className="flex flex-col items-center">
        {/* Hourglass */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <Hourglass 
            mode="casual"
            isRunning={gameState === "playing"} 
            size="lg" 
          />
        </motion.div>
        
        {/* Status text - NO TIME DISPLAY DURING SESSION */}
        <motion.p
          className="text-pixel-base text-muted-foreground mb-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {gameState === "idle" && "Stay as long as you can. No time limit."}
          {gameState === "playing" && "Stay present..."}
        </motion.p>
        
        {/* NO TIME DISPLAY HERE - removed the time indicator */}
        
        {/* Start button */}
        {gameState === "idle" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <PixelButton size="lg" onClick={handleStart}>
              Start
            </PixelButton>
          </motion.div>
        )}
        
        {/* Playing indicator - minimal, no time */}
        {gameState === "playing" && (
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-2 h-2 bg-primary animate-blink" />
            <span className="text-pixel-sm text-muted-foreground uppercase">
              Active
            </span>
          </motion.div>
        )}
      </div>
      
      {/* Failed alert - ONLY PLACE WHERE TIME IS SHOWN */}
      <FailedAlert
        isOpen={gameState === "failed"}
        onClose={handleReset}
        reason={failReason}
        timeSpent={timeSpent}
        mode="casual"
      />
    </div>
  );
};

// Helper function remains for FailedAlert
const formatTime = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
};

export default CasualMode;