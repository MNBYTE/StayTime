/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useRef, useEffect } from "react";

// Sound frequencies and patterns for pixel-style sounds
const createOscillator = (
  audioCtx: AudioContext,
  frequency: number,
  type: OscillatorType = "square",
  duration: number = 0.1,
  volume: number = 0.3
) => {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  
  gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  return { oscillator, gainNode, duration };
};

export const useSoundEffects = () => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isEnabledRef = useRef(true);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  }, []);

  // Click/Select sound - quick blip
  const playClick = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const { oscillator, duration } = createOscillator(ctx, 800, "square", 0.05, 0.2);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }, [getAudioContext]);

  // Start sound - ascending notes
  const playStart = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const notes = [400, 500, 600, 800];
    
    notes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "square", 0.1, 0.25);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 80);
    });
  }, [getAudioContext]);

  // Success sound - triumphant ascending arpeggio
  const playSuccess = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "square", 0.2, 0.3);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 120);
    });
  }, [getAudioContext]);

  // Failure sound - descending harsh tones
  const playFail = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const notes = [400, 300, 200];
    
    notes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "sawtooth", 0.15, 0.3);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 100);
    });
  }, [getAudioContext]);

  // Tick sound - subtle sand grain
  const playTick = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const { oscillator, duration } = createOscillator(ctx, 2000 + Math.random() * 500, "sine", 0.02, 0.05);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }, [getAudioContext]);

  // Hover sound
  const playHover = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const { oscillator, duration } = createOscillator(ctx, 600, "sine", 0.03, 0.1);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }, [getAudioContext]);

  // Warning sound - for dimming
  const playWarning = useCallback(() => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const { oscillator, duration } = createOscillator(ctx, 300, "triangle", 0.3, 0.15);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }, [getAudioContext]);

  const setEnabled = useCallback((enabled: boolean) => {
    isEnabledRef.current = enabled;
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return {
    playClick,
    playStart,
    playSuccess,
    playFail,
    playTick,
    playHover,
    playWarning,
    setEnabled,
  };
};
