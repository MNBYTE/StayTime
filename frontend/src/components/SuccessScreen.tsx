import { motion } from "framer-motion";
import PixelButton from "./PixelButton";
import { useNavigate } from "react-router-dom";

interface SuccessScreenProps {
  duration?: number;
  mode: "casual" | "challenge" | "competitive";
  message?: string;
}

const SuccessScreen = ({ duration, mode, message }: SuccessScreenProps) => {
  const navigate = useNavigate();
  
  return (
    <motion.div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full" style={{ backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 20px, hsl(var(--foreground)) 20px, hsl(var(--foreground)) 21px)` }} />
      </div>
      
      <motion.div className="relative z-10 text-center px-4" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
        <motion.h1 className="text-pixel-3xl md:text-[80px] font-pixel uppercase tracking-widest mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>You stayed.</motion.h1>
        
        {duration && <motion.p className="text-pixel-base text-muted-foreground mb-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>{Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')} of presence</motion.p>}
        
        {message && <motion.p className="text-pixel-lg text-primary mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>{message}</motion.p>}
        
        <motion.div className="flex flex-col sm:flex-row gap-4 justify-center mt-8" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }}>
          <PixelButton onClick={() => navigate(mode === "competitive" ? "/competitive/play" : `/select-mode`)} variant="primary">Again</PixelButton>
          <PixelButton onClick={() => navigate(mode === "competitive" ? "/competitive" : "/select-mode")} variant="ghost">{mode === "competitive" ? "Leaderboard" : "Change Mode"}</PixelButton>
        </motion.div>
      </motion.div>
      
      {[...Array(5)].map((_, i) => <motion.div key={i} className="absolute w-2 h-2 bg-sand-primary opacity-30" style={{ left: `${20 + i * 15}%`, bottom: "20%" }} animate={{ y: [-10, 10, -10], opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 4, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }} />)}
    </motion.div>
  );
};

export default SuccessScreen;
