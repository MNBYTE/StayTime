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

// Mode-specific sound presets
const modeSoundPresets = {
  casual: {
    startNotes: [400, 500, 600, 700], // Gentle ascending
    failNotes: [350, 250, 150], // Soft descending
    tickRange: [1800, 2200], // Higher, softer ticks
    successNotes: [523, 659, 784, 1047], // Pleasant arpeggio
  },
  challenge: {
    startNotes: [300, 400, 500, 600], // Lower, more serious
    failNotes: [450, 300, 150], // Sharp descending
    tickRange: [1600, 2000], // Medium ticks
    successNotes: [392, 523, 659, 880], // C4, C5, E5, A5 - triumphant
  },
  competitive: {
    startNotes: [600, 800, 1000, 1200], // Sharp, attention-grabbing
    failNotes: [500, 350, 200], // Harsh descending
    tickRange: [1400, 1800], // Lower, more urgent ticks
    successNotes: [659, 830, 988, 1318], // E5, G#5, B5, E6 - bright
  },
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

  // Start sound - mode-specific ascending notes
  const playStart = useCallback((mode: string = "casual") => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const preset = modeSoundPresets[mode as keyof typeof modeSoundPresets] || modeSoundPresets.casual;
    
    preset.startNotes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "square", 0.1, 0.25);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 80);
    });
  }, [getAudioContext]);

  // Success sound - mode-specific triumphant ascending
  const playSuccess = useCallback((mode: string = "casual") => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const preset = modeSoundPresets[mode as keyof typeof modeSoundPresets] || modeSoundPresets.casual;
    
    preset.successNotes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "square", 0.2, 0.3);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 120);
    });
  }, [getAudioContext]);

  // Failure sound - mode-specific descending tones
  const playFail = useCallback((mode: string = "casual") => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const preset = modeSoundPresets[mode as keyof typeof modeSoundPresets] || modeSoundPresets.casual;
    
    preset.failNotes.forEach((freq, i) => {
      setTimeout(() => {
        const { oscillator, duration } = createOscillator(ctx, freq, "sawtooth", 0.15, 0.3);
        oscillator.start();
        oscillator.stop(ctx.currentTime + duration);
      }, i * 100);
    });
  }, [getAudioContext]);

  // Tick sound - subtle sand grain, mode-specific
  const playTick = useCallback((mode: string = "casual") => {
    if (!isEnabledRef.current) return;
    const ctx = getAudioContext();
    const preset = modeSoundPresets[mode as keyof typeof modeSoundPresets] || modeSoundPresets.casual;
    const [min, max] = preset.tickRange;
    const frequency = min + Math.random() * (max - min);
    
    const { oscillator, duration } = createOscillator(ctx, frequency, "sine", 0.02, 0.05);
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