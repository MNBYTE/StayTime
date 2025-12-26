import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HelpCircle, BookOpen } from "lucide-react";
import PixelButton from "@/components/PixelButton";
import FAQModal from "@/components/FAQModal";
import HelpModal from "@/components/HelpModal";
import Hourglass from "@/components/Hourglass";

const Index = () => {
  const navigate = useNavigate();
  const [showFAQ, setShowFAQ] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Scanlines overlay */}
      <div className="fixed inset-0 pointer-events-none scanlines opacity-30" />
      
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px),
              linear-gradient(hsl(var(--foreground)) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />
      </div>
      
      {/* Top nav */}
      <motion.nav 
        className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="text-pixel-sm uppercase tracking-widest text-muted-foreground">
          Stay-Time
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFAQ(true)}
            className="p-2 hover:bg-foreground/5 transition-colors"
            aria-label="FAQ"
          >
            <BookOpen className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowHelp(true)}
            className="p-2 hover:bg-foreground/5 transition-colors"
            aria-label="Help"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </motion.nav>
      
      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Hourglass */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8"
        >
          <Hourglass progress={0.3} isRunning={false} size="lg" />
        </motion.div>
        
        {/* Title */}
        <motion.h1
          className="text-pixel-3xl md:text-[72px] font-pixel uppercase tracking-widest mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          Stay-Time
        </motion.h1>
        
        {/* Tagline */}
        <motion.p
          className="text-pixel-base text-muted-foreground mb-12 max-w-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          Feel time. Stay present. No distractions.
        </motion.p>
        
        {/* Start button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
        >
          <PixelButton
            size="lg"
            onClick={() => navigate("/select-mode")}
          >
            Start
          </PixelButton>
        </motion.div>
      </div>
      
      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-sand-primary/40"
          style={{
            left: `${15 + i * 15}%`,
            top: `${60 + (i % 3) * 10}%`,
          }}
          animate={{
            y: [-10, 10, -10],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.3,
            ease: "easeInOut",
          }}
        />
      ))}
      
      {/* Footer */}
      <motion.footer
        className="absolute bottom-4 text-pixel-xs text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        A mindfulness experiment
      </motion.footer>
      
      {/* Modals */}
      <FAQModal isOpen={showFAQ} onClose={() => setShowFAQ(false)} />
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
};

export default Index;
