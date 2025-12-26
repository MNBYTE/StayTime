import { motion } from "framer-motion";
import { useEffect, useState, useMemo } from "react";

interface HourglassProps {
  progress?: number; // Optional for modes that don't use progress
  isRunning: boolean;
  size?: "sm" | "md" | "lg";
}

const Hourglass = ({ progress, isRunning, size = "lg" }: HourglassProps) => {
  const [particles, setParticles] = useState<{ id: number; x: number; delay: number }[]>([]);
  const [sandCycle, setSandCycle] = useState(0.5); // Start with some sand at top
  
  const dimensions = useMemo(() => {
    switch (size) {
      case "sm": return { width: 80, height: 140 };
      case "md": return { width: 120, height: 200 };
      case "lg": return { width: 160, height: 280 };
    }
  }, [size]);

  // Generate falling sand particles continuously when running
  useEffect(() => {
    if (!isRunning) {
      setParticles([]);
      setSandCycle(0.5); // Reset to half full when stopped
      return;
    }

    const particleInterval = setInterval(() => {
      const newParticle = {
        id: Date.now() + Math.random(),
        x: Math.random() * 20 - 10,
        delay: Math.random() * 0.5,
      };
      
      setParticles(prev => [...prev.slice(-25), newParticle]);
    }, 80);

    // For infinite modes, slowly cycle sand from top to bottom and reset
    const cycleInterval = setInterval(() => {
      setSandCycle(prev => {
        // Slowly drain sand from top to bottom
        if (prev < 0.95) {
          return prev + 0.005;
        } else {
          // When bottom is almost full, reset to top
          return 0.05;
        }
      });
    }, 100);

    return () => {
      clearInterval(particleInterval);
      clearInterval(cycleInterval);
    };
  }, [isRunning]);

  // Use progress if provided, otherwise use sand cycle for infinite effect
  const effectiveProgress = progress !== undefined ? progress : sandCycle;
  
  // Calculate sand levels - always have some sand at top and bottom
  const topSandHeight = Math.max(10, (1 - effectiveProgress) * 70); // Minimum 10% at top
  const bottomSandHeight = Math.max(10, effectiveProgress * 70); // Minimum 10% at bottom

  return (
    <div 
      className="relative flex items-center justify-center"
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      {/* Glass frame */}
      <svg 
        viewBox="0 0 100 175" 
        className="w-full h-full"
        style={{ filter: "drop-shadow(2px 2px 0 hsl(var(--foreground) / 0.1))" }}
      >
        {/* Outer frame */}
        <path
          d="M15 5 H85 V15 L55 85 V90 L85 160 V170 H15 V160 L45 90 V85 L15 15 Z"
          fill="none"
          stroke="hsl(var(--glass-border))"
          strokeWidth="4"
          strokeLinejoin="miter"
        />
        
        {/* Top bulb background */}
        <path
          d="M20 10 H80 V15 L55 80 H45 L20 15 Z"
          fill="hsl(var(--glass-bg))"
        />
        
        {/* Bottom bulb background */}
        <path
          d="M45 95 H55 L80 160 V165 H20 V160 L45 95 Z"
          fill="hsl(var(--glass-bg))"
        />
        
        {/* Top sand - always show some sand */}
        <defs>
          <clipPath id="topBulb">
            <path d="M22 12 H78 V15 L55 78 H45 L22 15 Z" />
          </clipPath>
          <clipPath id="bottomBulb">
            <path d="M45 97 H55 L78 158 V163 H22 V158 L45 97 Z" />
          </clipPath>
        </defs>
        
        {/* Top sand - ALWAYS VISIBLE */}
        <g clipPath="url(#topBulb)">
          <motion.rect
            x="20"
            y={12 + (66 * effectiveProgress)}
            width="60"
            height={Math.max(10, 66 - (66 * effectiveProgress))}
            fill="hsl(var(--sand-primary))"
            initial={false}
            animate={{ 
              y: 12 + (66 * effectiveProgress),
              height: Math.max(10, 66 - (66 * effectiveProgress))
            }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
          {/* Sand gradient overlay */}
          <motion.rect
            x="20"
            y={12 + (66 * effectiveProgress)}
            width="60"
            height="8"
            fill="hsl(var(--sand-secondary))"
            initial={false}
            animate={{ 
              y: 12 + (66 * effectiveProgress)
            }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </g>
        
        {/* Bottom sand */}
        <g clipPath="url(#bottomBulb)">
          <motion.rect
            x="20"
            y={163 - (66 * effectiveProgress)}
            width="60"
            height={Math.max(10, 66 * effectiveProgress)}
            fill="hsl(var(--sand-primary))"
            initial={false}
            animate={{ 
              y: 163 - (66 * effectiveProgress),
              height: Math.max(10, 66 * effectiveProgress)
            }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
          {/* Sand pile top highlight */}
          <motion.rect
            x="20"
            y={163 - (66 * effectiveProgress)}
            width="60"
            height="4"
            fill="hsl(var(--sand-secondary))"
            initial={false}
            animate={{ 
              y: 163 - (66 * effectiveProgress)
            }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </g>
        
        {/* Neck piece */}
        <rect x="46" y="82" width="8" height="11" fill="hsl(var(--glass-border))" />
        
        {/* Frame top bar */}
        <rect x="10" y="2" width="80" height="6" fill="hsl(var(--glass-border))" />
        
        {/* Frame bottom bar */}
        <rect x="10" y="167" width="80" height="6" fill="hsl(var(--glass-border))" />
        
        {/* Pixel details on frame */}
        <rect x="12" y="4" width="4" height="2" fill="hsl(var(--foreground) / 0.3)" />
        <rect x="84" y="4" width="4" height="2" fill="hsl(var(--foreground) / 0.3)" />
        <rect x="12" y="169" width="4" height="2" fill="hsl(var(--foreground) / 0.3)" />
        <rect x="84" y="169" width="4" height="2" fill="hsl(var(--foreground) / 0.3)" />
        
        {/* Sand flow indicators in neck */}
        {isRunning && (
          <>
            <motion.circle
              cx="50"
              cy="86"
              r="2"
              fill="hsl(var(--sand-primary))"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
            <motion.circle
              cx="50"
              cy="88"
              r="2"
              fill="hsl(var(--sand-primary))"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
            />
          </>
        )}
      </svg>
      
      {/* Falling sand particles - always show when running */}
      {isRunning && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute w-1.5 h-1.5 bg-sand-primary rounded-full"
              style={{
                left: `calc(50% + ${particle.x}px)`,
                top: "40%", // Start from neck area
              }}
              initial={{ y: 0, opacity: 1, scale: 1 }}
              animate={{ 
                y: dimensions.height * 0.45, 
                opacity: 0, 
                scale: 0.5 
              }}
              transition={{
                duration: 0.8,
                delay: particle.delay,
                ease: "easeIn",
              }}
            />
          ))}
        </div>
      )}
      
      {/* Subtle glow when running */}
      {isRunning && (
        <motion.div
          className="absolute inset-0 rounded-full opacity-30"
          style={{
            background: "radial-gradient(circle, hsl(var(--sand-primary) / 0.4) 0%, transparent 70%)",
          }}
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
};

export default Hourglass;