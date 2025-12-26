import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Hourglass from "@/components/Hourglass";
import PixelButton from "@/components/PixelButton";
import FailedAlert from "@/components/FailedAlert";
import SuccessScreen from "@/components/SuccessScreen";
import TimeSelectionModal from "@/components/TimeSelectionModal";
import { useStayDetection } from "@/hooks/useStayDetection";
import { useTimer } from "@/hooks/useTimer";

const ChallengeMode = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<"idle" | "selecting" | "playing" | "failed" | "success">("idle");
  const [failReason, setFailReason] = useState("");
  const [duration, setDuration] = useState(300); // Default 5 minutes

  const handleComplete = useCallback(() => {
    setGameState("success");
  }, []);

  const handleFail = useCallback((reason: string) => {
    setFailReason(reason);
    setGameState("failed");
  }, []);

  const { reset: resetDetection } = useStayDetection({
    isActive: gameState === "playing",
    onFail: handleFail,
  });

  const { progress, reset: resetTimer } = useTimer({
    duration,
    onComplete: handleComplete,
    isRunning: gameState === "playing",
  });

  const handleSelectTime = (seconds: number) => {
    setDuration(seconds);
    resetTimer();
    resetDetection();
    setGameState("playing");
  };

  const handleReset = () => {
    resetTimer();
    resetDetection();
    setGameState("idle");
  };

  // Calculate dim opacity based on progress (starts dimming after 50%)
  const dimOpacity = gameState === "playing" && progress > 0.5 
    ? Math.min((progress - 0.5) * 1.4, 0.7) // Max 70% dim
    : 0;

  if (gameState === "success") {
    return <SuccessScreen duration={duration} mode="challenge" />;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden theme-challenge">
      {/* Dim overlay */}
      <motion.div
        className="fixed inset-0 bg-black pointer-events-none z-20"
        animate={{ opacity: dimOpacity }}
        transition={{ duration: 2 }}
      />
      
      {/* Scanlines */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20 z-10" />
      
      {/* Back button */}
      {gameState === "idle" && (
        <motion.button
          onClick={() => navigate("/select-mode")}
          className="absolute top-4 left-4 p-2 hover:bg-foreground/5 transition-colors flex items-center gap-2 z-30"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-pixel-sm">Back</span>
        </motion.button>
      )}
      
      {/* Mode label */}
      <motion.div
        className="absolute top-4 right-4 px-3 py-1 bg-[hsl(200,30%,50%)]/20 border-2 border-[hsl(200,30%,50%)] z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <span className="text-pixel-xs uppercase tracking-wider">Challenge</span>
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
            isRunning={gameState === "playing"} 
            size="lg" 
          />
        </motion.div>
        
        {/* Status text */}
        <motion.p
          className="text-pixel-base text-muted-foreground mb-8 text-center"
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
        
        {/* Playing indicator */}
        {gameState === "playing" && (
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-2 h-2 bg-[hsl(200,30%,50%)] animate-blink" />
            <span className="text-pixel-sm text-muted-foreground uppercase">
              {Math.floor((1 - progress) * duration / 60)}:{Math.floor((1 - progress) * duration % 60).toString().padStart(2, '0')} remaining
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
      
      {/* Failed alert */}
      <FailedAlert
        isOpen={gameState === "failed"}
        onClose={handleReset}
        reason={failReason}
      />
    </div>
  );
};

export default ChallengeMode;
