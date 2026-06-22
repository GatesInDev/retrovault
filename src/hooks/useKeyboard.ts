'use client';

import { useEffect, useState, useCallback } from 'react';

export interface UseKeyboardReturn {
  pressedKeys: Set<string>;
  isPressed: (key: string) => boolean;
}

export function useKeyboard(): UseKeyboardReturn {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't capture when focus is on input elements
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
      return;
    }
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.add(e.code);
      return next;
    });
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.delete(e.code);
      return next;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const isPressed = useCallback(
    (key: string) => pressedKeys.has(key),
    [pressedKeys]
  );

  return { pressedKeys, isPressed };
}
