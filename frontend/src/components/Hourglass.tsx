import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

interface HourglassProps {
  progress?: number; // 0 → 1
  isRunning: boolean;
  failed?: boolean;
  size?: "sm" | "md" | "lg";
  mode?: "casual" | "challenge" | "competitive";
}

const Hourglass = ({
  progress = 0,
  isRunning,
  failed = false,
  size = "lg",
  mode = "casual",
}: HourglassProps) => {
  const [particles, setParticles] = useState<
    { id: number; x: number; delay: number }[]
  >([]);

  const prevRunning = useRef(isRunning);

  const dimensions = useMemo(() => {
    switch (size) {
      case "sm":
        return { width: 80, height: 140 };
      case "md":
        return { width: 120, height: 200 };
      default:
        return { width: 160, height: 280 };
    }
  }, [size]);

  const isInfinite = mode === "casual" || mode === "competitive";

  /** =====================
   *  Sand math
   *  ===================== */
  const BULB_HEIGHT = 66;
  const TOP_Y = 12;
  const BOTTOM_Y = 163;

  const effectiveProgress = isInfinite ? 0.25 : progress;

  const topHeight = BULB_HEIGHT * (1 - effectiveProgress);
  const bottomHeight = BULB_HEIGHT * effectiveProgress;

  const topY = TOP_Y + (BULB_HEIGHT - topHeight);
  const bottomY = BOTTOM_Y - bottomHeight;

  /** =====================
   *  Falling sand stream
   *  ===================== */
  useEffect(() => {
    if (!isRunning) {
      setParticles([]);
      prevRunning.current = isRunning;
      return;
    }

    const interval = setInterval(() => {
      setParticles((p) =>
        [...p.slice(-20), {
          id: Date.now() + Math.random(),
          x: Math.random() * 6 - 3,
          delay: Math.random() * 0.1,
        }]
      );
    }, 80);

    prevRunning.current = isRunning;
    return () => clearInterval(interval);
  }, [isRunning]);

  /** =====================
   *  Shake on failure
   *  ===================== */
  const shake =
    failed && !isRunning
      ? {
          x: [0, -2, 2, -2, 2, 0],
          y: [0, 1, -1, 1, -1, 0],
        }
      : {};

  /** =====================
   *  Sand pile curve
   *  ===================== */
  const pileWidth = 28 + bottomHeight * 0.3;
  const pilePeakY = bottomY - bottomHeight * 0.4;

  return (
    <motion.div
      className="relative flex items-center justify-center"
      style={{ width: dimensions.width, height: dimensions.height }}
      animate={shake}
      transition={{ duration: 0.25 }}
    >
      <svg viewBox="0 0 100 175" className="w-full h-full">
        {/* Frame */}
        <path
          d="M15 5 H85 V15 L55 85 V90 L85 160 V170 H15 V160 L45 90 V85 L15 15 Z"
          fill="none"
          stroke="hsl(var(--glass-border))"
          strokeWidth="4"
        />

        {/* Bulbs */}
        <path d="M20 10 H80 V15 L55 80 H45 L20 15 Z" fill="hsl(var(--glass-bg))" />
        <path d="M45 95 H55 L80 160 V165 H20 V160 L45 95 Z" fill="hsl(var(--glass-bg))" />

        <defs>
          <clipPath id="topBulb">
            <path d="M22 12 H78 V15 L55 78 H45 L22 15 Z" />
          </clipPath>
          <clipPath id="bottomBulb">
            <path d="M45 97 H55 L78 158 V163 H22 V158 L45 97 Z" />
          </clipPath>

          {/* Pixelated sand */}
          <pattern id="pixelSand" width="3" height="3" patternUnits="userSpaceOnUse">
            <rect width="3" height="3" fill="hsl(var(--sand-secondary))" />
            <rect width="2" height="2" fill="hsl(var(--sand-primary))" />
          </pattern>
        </defs>

        {/* Top sand */}
        <g clipPath="url(#topBulb)">
          <motion.rect
            x="22"
            width="56"
            y={topY}
            height={topHeight}
            fill="url(#pixelSand)"
            animate={{ y: topY, height: topHeight }}
            transition={{ duration: isInfinite ? 0 : 0.4, ease: "linear" }}
          />
        </g>

        {/* Bottom sand pile */}
        <g clipPath="url(#bottomBulb)">
          <motion.path
            d={`
              M ${50 - pileWidth} ${bottomY}
              Q 50 ${pilePeakY}
              ${50 + pileWidth} ${bottomY}
              L ${50 + pileWidth} 170
              L ${50 - pileWidth} 170
              Z
            `}
            fill="url(#pixelSand)"
            animate={{}}
            transition={{ duration: 0.4, ease: "linear" }}
          />
        </g>

        {/* Neck */}
        <rect x="46" y="82" width="8" height="11" fill="hsl(var(--glass-border))" />
        <rect x="48" y="84" width="4" height="7" fill="hsl(var(--glass-bg))" />

        {/* Falling grain */}
        {isRunning && (
          <motion.rect
            x="49"
            y="85"
            width="2"
            height="2"
            fill="hsl(var(--sand-primary))"
            animate={{ y: [85, 92], opacity: [1, 0] }}
            transition={{ duration: 0.25, repeat: Infinity }}
          />
        )}

        {/* Glass cracks */}
        {failed && (
          <>
            <motion.path
              d="M50 10 L47 40 L52 70"
              stroke="hsl(var(--foreground) / 0.4)"
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4 }}
            />
            <motion.path
              d="M30 30 L40 55"
              stroke="hsl(var(--foreground) / 0.3)"
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.1 }}
            />
          </>
        )}
      </svg>

      {/* Falling particles (outside SVG for depth) */}
      {isRunning && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-1 h-1"
              style={{
                left: `calc(50% + ${p.x}px)`,
                top: "42%",
                background: "hsl(var(--sand-primary))",
              }}
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: dimensions.height * 0.45, opacity: 0 }}
              transition={{ duration: 0.6, delay: p.delay, ease: "easeIn" }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Hourglass;
