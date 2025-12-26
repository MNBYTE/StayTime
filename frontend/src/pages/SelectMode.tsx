import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Coffee, Moon, Trophy } from "lucide-react";
import ModeCard from "@/components/ModeCard";

const SelectMode = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8 relative overflow-hidden">
      {/* Scanlines */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-20" />
      
      {/* Back button */}
      <motion.button
        onClick={() => navigate("/")}
        className="absolute top-4 left-4 p-2 hover:bg-foreground/5 transition-colors flex items-center gap-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-pixel-sm">Back</span>
      </motion.button>
      
      {/* Title */}
      <motion.div
        className="text-center mt-16 mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-pixel-2xl font-pixel uppercase tracking-widest mb-2">
          Choose Mode
        </h1>
        <p className="text-pixel-sm text-muted-foreground">
          How will you experience time?
        </p>
      </motion.div>
      
      {/* Mode cards */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-center justify-center w-full max-w-4xl">
        <ModeCard
          title="Casual"
          description="Simple. Start the hourglass, its an infinte journey from thereon. Perfect for beginners."
          icon={<Coffee className="w-6 h-6 text-[hsl(35,30%,96%)]" />}
          theme="casual"
          onClick={() => navigate("/casual")}
          delay={0.1}
        />
        
        <ModeCard
          title="Challenge"
          description="Set your own time goal. Screen dims as sand falls. Embrace the darkness."
          icon={<Moon className="w-6 h-6 text-[hsl(220,10%,90%)]" />}
          theme="challenge"
          onClick={() => navigate("/challenge")}
          delay={0.2}
        />
        
        <ModeCard
          title="Competitive"
          description="Join the leaderboard. Track your total time against others. Prove your presence."
          icon={<Trophy className="w-6 h-6 text-[hsl(180,20%,8%)]" />}
          theme="competitive"
          onClick={() => navigate("/competitive")}
          delay={0.3}
        />
      </div>
      
      {/* Decorative elements */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 bg-muted-foreground/30"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </motion.div>
    </div>
  );
};

export default SelectMode;
