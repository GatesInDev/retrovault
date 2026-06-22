'use client';

import React, { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { getSaveStates, deleteSaveState } from '@/lib/db';
import { useEmulatorStore } from '@/stores/emulatorStore';
import { SAVE_STATE_SLOTS } from '@/lib/constants';
import { formatDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { SaveStateEntry } from '@/types/library';

interface SaveStatePanelProps {
  open: boolean;
  onClose: () => void;
  onSave: (slot: number) => Promise<void>;
  onLoad: (slot: number) => Promise<void>;
}

export function SaveStatePanel({ open, onClose, onSave, onLoad }: SaveStatePanelProps) {
  const romId = useEmulatorStore((s) => s.currentROMId);
  const [states, setStates] = useState<(SaveStateEntry | null)[]>(Array(SAVE_STATE_SLOTS).fill(null));
  const [saving, setSaving] = useState<number | null>(null);
  const [loading, setLoading] = useState<number | null>(null);

  useEffect(() => {
    if (!open || !romId) return;
    getSaveStates(romId).then((entries) => {
      const slots: (SaveStateEntry | null)[] = Array(SAVE_STATE_SLOTS).fill(null);
      for (const entry of entries) {
        if (entry.slot < SAVE_STATE_SLOTS) slots[entry.slot] = entry;
      }
      setStates(slots);
    });
  }, [open, romId]);

  const handleSave = async (slot: number) => {
    setSaving(slot);
    try {
      await onSave(slot);
      // Reload
      if (romId) {
        const entries = await getSaveStates(romId);
        const slots: (SaveStateEntry | null)[] = Array(SAVE_STATE_SLOTS).fill(null);
        for (const entry of entries) {
          if (entry.slot < SAVE_STATE_SLOTS) slots[entry.slot] = entry;
        }
        setStates(slots);
      }
    } finally {
      setSaving(null);
    }
  };

  const handleLoad = async (slot: number) => {
    setLoading(slot);
    try {
      await onLoad(slot);
      onClose();
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (entry: SaveStateEntry) => {
    await deleteSaveState(entry.id);
    setStates((prev) => {
      const next = [...prev];
      next[entry.slot] = null;
      return next;
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Save States" size="lg">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {states.map((state, slot) => (
          <div
            key={slot}
            className={cn(
              'flex flex-col rounded-lg border overflow-hidden',
              state ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-800 bg-zinc-900'
            )}
          >
            {/* Thumbnail */}
            <div className="aspect-video bg-zinc-950 flex items-center justify-center overflow-hidden">
              {state?.screenshot ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={state.screenshot}
                  alt={`Slot ${slot + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-zinc-700">Empty</span>
              )}
            </div>

            {/* Info */}
            <div className="p-2 flex-1">
              <p className="text-xs font-medium text-zinc-300">Slot {slot + 1}</p>
              {state && (
                <p className="text-xs text-zinc-500 mt-0.5">{formatDate(state.createdAt)}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-1 p-2 pt-0">
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 text-xs"
                isLoading={saving === slot}
                onClick={() => handleSave(slot)}
                aria-label={`Save to slot ${slot + 1}`}
              >
                <Save size={12} />
              </Button>
              {state && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-xs"
                    isLoading={loading === slot}
                    onClick={() => handleLoad(slot)}
                    aria-label={`Load slot ${slot + 1}`}
                  >
                    <FolderOpen size={12} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={() => handleDelete(state)}
                    aria-label={`Delete slot ${slot + 1}`}
                  >
                    <Trash2 size={12} />
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
