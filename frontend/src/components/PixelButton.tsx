import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PixelButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}

const PixelButton = ({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled = false,
  className,
}: PixelButtonProps) => {
  const baseStyles = "relative font-pixel uppercase tracking-wider transition-all duration-100 select-none";
  
  const variantStyles = {
    primary: "bg-primary text-primary-foreground border-4 border-foreground/20",
    secondary: "bg-secondary text-secondary-foreground border-4 border-foreground/10",
    ghost: "bg-transparent text-foreground border-4 border-foreground/20 hover:bg-foreground/5",
  };
  
  const sizeStyles = {
    sm: "px-4 py-2 text-pixel-sm",
    md: "px-6 py-3 text-pixel-base",
    lg: "px-8 py-4 text-pixel-lg",
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      style={{
        boxShadow: disabled ? "none" : "4px 4px 0 hsl(var(--foreground) / 0.2)",
      }}
      whileHover={disabled ? {} : { 
        x: 2, 
        y: 2,
        boxShadow: "2px 2px 0 hsl(var(--foreground) / 0.2)",
      }}
      whileTap={disabled ? {} : { 
        x: 4, 
        y: 4,
        boxShadow: "0px 0px 0 hsl(var(--foreground) / 0.2)",
      }}
    >
      {children}
    </motion.button>
  );
};

export default PixelButton;
