'use client';

import { useEffect, useState, useRef } from 'react';
import { useEmulatorStore } from '@/stores/emulatorStore';

const SMOOTHING = 0.85; // exponential moving average factor

export function useFPS(): number {
  const rawFPS = useEmulatorStore((s) => s.fps);
  const [smoothFPS, setSmoothFPS] = useState(0);
  const smoothRef = useRef(0);

  useEffect(() => {
    smoothRef.current = smoothRef.current * SMOOTHING + rawFPS * (1 - SMOOTHING);
    setSmoothFPS(Math.round(smoothRef.current));
  }, [rawFPS]);

  return smoothFPS;
}
