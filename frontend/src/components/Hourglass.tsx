/* eslint-disable @typescript-eslint/no-explicit-any */
import { motion } from "framer-motion";
import { useEffect, useState, useMemo } from "react";

interface HourglassProps {
  progress?: number; // 0 to 1 (0 = full top, 1 = full bottom) - for Challenge/Competitive
  isRunning: boolean;
  size?: "sm" | "md" | "lg";
  mode?: "casual" | "challenge" | "competitive";
}

const Hourglass = ({ 
  progress, 
  isRunning, 
  size = "lg", 
  mode = "casual" 
}: HourglassProps) => {
  const [particles, setParticles] = useState<{ id: number; x: number; delay: number }[]>([]);
  const [sandCycle, setSandCycle] = useState(0.3); // Start with some sand at top
  
  const dimensions = useMemo(() => {
    switch (size) {
      case "sm": return { width: 80, height: 140 };
      case "md": return { width: 120, height: 200 };
      case "lg": return { width: 160, height: 280 };
      default: return { width: 160, height: 280 };
    }
  }, [size]);

  // For Casual mode: Infinite sand flow without progress
  // For Challenge/Competitive: Progress-based sand flow
  const isInfiniteMode = mode === "casual" || progress === undefined;

  // Generate falling sand particles
  useEffect(() => {
    if (!isRunning) {
      setParticles([]);
      if (isInfiniteMode) {
        setSandCycle(0.3); // Reset to partial sand when stopped
      }
      return;
    }

    // Particle generation - more particles when sand is flowing faster
    const particleInterval = setInterval(() => {
      const particleCount = isInfiniteMode ? 3 : Math.max(1, Math.floor(3 * (progress || 0.5)));
      
      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + Math.random() + i,
        x: Math.random() * 18 - 9, // Slightly narrower spread
        delay: Math.random() * 0.3,
        size: Math.random() * 1.5 + 0.5, // Random particle size
      }));
      
      setParticles(prev => [...prev.slice(-30), ...newParticles]);
    }, isInfiniteMode ? 100 : 120);

    // For Casual mode: Cycle sand from top to bottom and reset
    if (isInfiniteMode) {
      const cycleInterval = setInterval(() => {
        setSandCycle(prev => {
          if (prev < 0.92) {
            return prev + 0.008; // Slower, smoother transition
          } else {
            // When bottom is almost full, reset to top
            return 0.08;
          }
        });
      }, 150);

      return () => {
        clearInterval(particleInterval);
        clearInterval(cycleInterval);
      };
    }

    return () => {
      clearInterval(particleInterval);
    };
  }, [isRunning, isInfiniteMode, progress]);

  // Determine effective progress based on mode
  const effectiveProgress = isInfiniteMode ? sandCycle : (progress || 0);
  
  // Calculate sand levels with smoother transitions
  const topSandHeight = isInfiniteMode 
    ? Math.max(15, (1 - effectiveProgress) * 65) // Always have sand in Casual
    : (1 - effectiveProgress) * 66;
  
  const bottomSandHeight = isInfiniteMode 
    ? Math.max(15, effectiveProgress * 65) // Always have sand in Casual
    : effectiveProgress * 66;

  // Particle speed based on progress
  const particleSpeed = isInfiniteMode 
    ? 0.9 + sandCycle * 0.3 // Faster as sand accumulates
    : 0.8 + (progress || 0) * 0.4; // Faster as progress increases

  return (
    <div 
      className="relative flex items-center justify-center"
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      {/* Glass frame */}
      <svg 
        viewBox="0 0 100 175" 
        className="w-full h-full"
        style={{ 
          filter: "drop-shadow(2px 2px 0 hsl(var(--foreground) / 0.1))",
        }}
      >
        {/* Outer frame - thicker for better visibility */}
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
          fill="hsl(var(--glass-bg) / 0.8)"
        />
        
        {/* Bottom bulb background */}
        <path
          d="M45 95 H55 L80 160 V165 H20 V160 L45 95 Z"
          fill="hsl(var(--glass-bg) / 0.8)"
        />
        
        {/* Clip paths for sand */}
        <defs>
          <clipPath id="topBulb">
            <path d="M22 12 H78 V15 L55 78 H45 L22 15 Z" />
          </clipPath>
          <clipPath id="bottomBulb">
            <path d="M45 97 H55 L78 158 V163 H22 V158 L45 97 Z" />
          </clipPath>
          
          {/* Gradient for sand */}
          <linearGradient id="sandGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--sand-primary))" />
            <stop offset="100%" stopColor="hsl(var(--sand-secondary))" />
          </linearGradient>
          
          <linearGradient id="sandHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--sand-secondary) / 0.8)" />
            <stop offset="50%" stopColor="hsl(var(--sand-primary) / 0.9)" />
            <stop offset="100%" stopColor="hsl(var(--sand-secondary) / 0.8)" />
          </linearGradient>
        </defs>
        
        {/* Top sand */}
        <g clipPath="url(#topBulb)">
          <motion.rect
            x="20"
            y={12 + (66 * effectiveProgress)}
            width="60"
            height={topSandHeight}
            fill="url(#sandGradient)"
            initial={false}
            animate={{ 
              y: 12 + (66 * effectiveProgress),
              height: topSandHeight
            }}
            transition={{ 
              duration: isInfiniteMode ? 0.7 : 0.5, 
              ease: isInfiniteMode ? "easeInOut" : "linear" 
            }}
          />
          {/* Sand surface highlight */}
          <motion.rect
            x="20"
            y={12 + (66 * effectiveProgress)}
            width="60"
            height="6"
            fill="url(#sandHighlight)"
            initial={false}
            animate={{ y: 12 + (66 * effectiveProgress) }}
            transition={{ 
              duration: isInfiniteMode ? 0.7 : 0.5,
              ease: isInfiniteMode ? "easeInOut" : "linear"
            }}
          />
        </g>
        
        {/* Bottom sand */}
        <g clipPath="url(#bottomBulb)">
          <motion.rect
            x="20"
            y={163 - (66 * effectiveProgress)}
            width="60"
            height={bottomSandHeight}
            fill="url(#sandGradient)"
            initial={false}
            animate={{ 
              y: 163 - (66 * effectiveProgress),
              height: bottomSandHeight
            }}
            transition={{ 
              duration: isInfiniteMode ? 0.7 : 0.5,
              ease: isInfiniteMode ? "easeInOut" : "linear"
            }}
          />
          {/* Sand pile top highlight */}
          <motion.rect
            x="20"
            y={163 - (66 * effectiveProgress)}
            width="60"
            height="5"
            fill="url(#sandHighlight)"
            initial={false}
            animate={{ y: 163 - (66 * effectiveProgress) }}
            transition={{ 
              duration: isInfiniteMode ? 0.7 : 0.5,
              ease: isInfiniteMode ? "easeInOut" : "linear"
            }}
          />
        </g>
        
        {/* Neck piece with inner detail */}
        <rect x="46" y="82" width="8" height="11" fill="hsl(var(--glass-border))" />
        <rect x="48" y="84" width="4" height="7" fill="hsl(var(--glass-bg))" />
        
        {/* Frame top bar */}
        <rect x="10" y="2" width="80" height="6" fill="hsl(var(--glass-border))" />
        <rect x="12" y="4" width="76" height="2" fill="hsl(var(--glass-bg))" />
        
        {/* Frame bottom bar */}
        <rect x="10" y="167" width="80" height="6" fill="hsl(var(--glass-border))" />
        <rect x="12" y="169" width="76" height="2" fill="hsl(var(--glass-bg))" />
        
        {/* Pixel details on frame */}
        <rect x="12" y="4" width="4" height="2" fill="hsl(var(--foreground) / 0.4)" />
        <rect x="84" y="4" width="4" height="2" fill="hsl(var(--foreground) / 0.4)" />
        <rect x="12" y="169" width="4" height="2" fill="hsl(var(--foreground) / 0.4)" />
        <rect x="84" y="169" width="4" height="2" fill="hsl(var(--foreground) / 0.4)" />
        
        {/* Sand flow indicators in neck - only show when running */}
        {isRunning && (
          <g>
            <motion.circle
              cx="50"
              cy="86"
              r="1.5"
              fill="hsl(var(--sand-primary))"
              animate={{ 
                opacity: [0.2, 0.8, 0.2],
                cy: [86, 87, 86]
              }}
              transition={{ 
                duration: 0.6, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.circle
              cx="50"
              cy="88"
              r="1.5"
              fill="hsl(var(--sand-primary))"
              animate={{ 
                opacity: [0.2, 0.8, 0.2],
                cy: [88, 89, 88]
              }}
              transition={{ 
                duration: 0.6, 
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.2
              }}
            />
          </g>
        )}
        
        {/* Inner glass reflection */}
        <path
          d="M25 15 L48 70 M75 15 L52 70"
          fill="none"
          stroke="hsl(var(--glass-bg) / 0.6)"
          strokeWidth="1"
          strokeDasharray="2,2"
        />
      </svg>
      
      {/* Falling sand particles */}
      {isRunning && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle: any) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full bg-sand-primary"
              style={{
                left: `calc(50% + ${particle.x}px)`,
                top: "40%",
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                boxShadow: `0 0 2px hsl(var(--sand-secondary) / 0.5)`,
              }}
              initial={{ y: 0, opacity: 1, scale: 1 }}
              animate={{ 
                y: dimensions.height * 0.48, 
                opacity: 0, 
                scale: 0.3,
                x: particle.x * 0.5 // Slight horizontal drift
              }}
              transition={{
                duration: particleSpeed,
                delay: particle.delay,
                ease: "easeIn",
              }}
            />
          ))}
        </div>
      )}
      
      {/* Subtle glow when running - varies by mode */}
      {isRunning && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(
              circle at 50% 50%, 
              hsl(var(--sand-primary) / ${isInfiniteMode ? 0.25 : 0.2}) 0%, 
              transparent 70%
            )`,
          }}
          animate={{ 
            scale: [1, 1.02, 1],
            opacity: [0.2, 0.3, 0.2]
          }}
          transition={{ 
            duration: isInfiniteMode ? 3 : 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
        />
      )}
    </div>
  );
};

export default Hourglass;