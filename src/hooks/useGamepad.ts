'use client';

import { useEffect, useState, useCallback } from 'react';

export interface GamepadState {
  index: number;
  id: string;
  buttons: boolean[];
  axes: number[];
}

export interface UseGamepadReturn {
  gamepads: GamepadState[];
  isConnected: boolean;
}

export function useGamepad(): UseGamepadReturn {
  const [gamepads, setGamepads] = useState<GamepadState[]>([]);
  const pollRef = { current: 0 };

  const readGamepads = useCallback(() => {
    const raw = navigator.getGamepads();
    const active: GamepadState[] = [];
    for (const gp of raw) {
      if (!gp) continue;
      active.push({
        index: gp.index,
        id: gp.id,
        buttons: gp.buttons.map((b) => b.pressed),
        axes: Array.from(gp.axes),
      });
    }
    setGamepads(active);
  }, []);

  useEffect(() => {
    const onConnect = () => {
      readGamepads();
    };
    const onDisconnect = () => {
      readGamepads();
    };

    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);

    // Poll for button state changes
    const poll = () => {
      readGamepads();
      pollRef.current = requestAnimationFrame(poll);
    };
    pollRef.current = requestAnimationFrame(poll);

    return () => {
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
      cancelAnimationFrame(pollRef.current);
    };
  }, [readGamepads]);

  return {
    gamepads,
    isConnected: gamepads.length > 0,
  };
}
