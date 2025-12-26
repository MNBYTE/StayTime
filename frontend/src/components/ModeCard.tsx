import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModeCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  theme: "casual" | "challenge" | "competitive";
  onClick: () => void;
  delay?: number;
}

const ModeCard = ({ title, description, icon, theme, onClick, delay = 0 }: ModeCardProps) => {
  const themeStyles = {
    casual: {
      bg: "bg-[hsl(35,30%,92%)]",
      border: "border-[hsl(35,25%,70%)]",
      text: "text-[hsl(35,25%,20%)]",
      accent: "bg-[hsl(25,50%,60%)]",
    },
    challenge: {
      bg: "bg-[hsl(220,15%,15%)]",
      border: "border-[hsl(220,15%,35%)]",
      text: "text-[hsl(220,10%,90%)]",
      accent: "bg-[hsl(200,30%,50%)]",
    },
    competitive: {
      bg: "bg-[hsl(180,20%,12%)]",
      border: "border-[hsl(180,20%,30%)]",
      text: "text-[hsl(175,60%,85%)]",
      accent: "bg-[hsl(165,70%,50%)]",
    },
  };

  const styles = themeStyles[theme];

  return (
    <motion.button
      onClick={onClick}
      className={cn(
        "relative w-full max-w-xs p-6 text-left border-4 transition-all",
        styles.bg,
        styles.border,
        styles.text
      )}
      style={{
        boxShadow: "6px 6px 0 hsl(var(--foreground) / 0.15)",
      }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      whileHover={{ 
        x: 3, 
        y: 3,
        boxShadow: "3px 3px 0 hsl(var(--foreground) / 0.15)",
      }}
      whileTap={{ 
        x: 6, 
        y: 6,
        boxShadow: "0px 0px 0 hsl(var(--foreground) / 0.15)",
      }}
    >
      {/* Icon */}
      <div className={cn(
        "w-12 h-12 mb-4 flex items-center justify-center",
        styles.accent
      )}>
        {icon}
      </div>
      
      {/* Title */}
      <h3 className="text-pixel-lg font-pixel uppercase tracking-wider mb-2">
        {title}
      </h3>
      
      {/* Description */}
      <p className="text-pixel-sm opacity-80 leading-relaxed">
        {description}
      </p>
      
      {/* Pixel corner decoration */}
      <div className={cn(
        "absolute bottom-2 right-2 w-2 h-2",
        styles.accent
      )} />
      <div className={cn(
        "absolute bottom-4 right-2 w-2 h-2",
        styles.accent,
        "opacity-50"
      )} />
      <div className={cn(
        "absolute bottom-2 right-4 w-2 h-2",
        styles.accent,
        "opacity-50"
      )} />
    </motion.button>
  );
};

export default ModeCard;
