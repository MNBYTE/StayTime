import { useState, useEffect, useCallback, useRef } from "react";

interface UseTimerProps {
  duration: number; // in seconds
  onComplete: () => void;
  isRunning: boolean;
}

export const useTimer = ({ duration, onComplete, isRunning }: UseTimerProps) => {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedElapsedRef = useRef(0);

  const progress = Math.min(elapsed / duration, 1);
  const remaining = Math.max(duration - elapsed, 0);

  const start = useCallback(() => {
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now() - pausedElapsedRef.current * 1000;
    }
  }, []);

  const reset = useCallback(() => {
    setElapsed(0);
    startTimeRef.current = null;
    pausedElapsedRef.current = 0;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isRunning) {
      start();
      
      intervalRef.current = setInterval(() => {
        if (startTimeRef.current !== null) {
          const newElapsed = (Date.now() - startTimeRef.current) / 1000;
          setElapsed(newElapsed);
          
          if (newElapsed >= duration) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            onComplete();
          }
        }
      }, 100);
    } else {
      pausedElapsedRef.current = elapsed;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, duration, start, onComplete, elapsed]);

  return {
    elapsed,
    remaining,
    progress,
    reset,
  };
};
