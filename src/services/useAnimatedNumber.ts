import { useEffect, useState, useRef } from 'react';

/**
 * Lightweight, hardware-efficient numeric counter transition hook.
 * Animates over 220ms using requestAnimationFrame and cubic-out easing,
 * consuming zero CPU/GPU once settled.
 */
export function useAnimatedNumber(targetValue: number, durationMs: number = 220): number {
  const [displayValue, setDisplayValue] = useState<number>(targetValue);
  const startValueRef = useRef<number>(targetValue);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    const startVal = displayValue;
    startValueRef.current = startVal;
    const diff = targetValue - startVal;

    if (Math.abs(diff) < 0.05) {
      setDisplayValue(targetValue);
      return;
    }

    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + diff * eased;

      if (progress < 1) {
        setDisplayValue(current);
        frameRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(targetValue);
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(step);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [targetValue, durationMs]);

  return displayValue;
}
