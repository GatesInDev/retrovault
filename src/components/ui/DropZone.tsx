'use client';

import React, { useState, useCallback, DragEvent, InputHTMLAttributes, useRef } from 'react';
import { Upload, FileX } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  sublabel?: string;
  className?: string;
  disabled?: boolean;
}

export function DropZone({
  onFiles,
  accept,
  multiple = false,
  label = 'Drop ROM file here',
  sublabel = 'or click to browse',
  className,
  disabled = false,
}: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isDragInvalid, setIsDragInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const checkAccepted = useCallback(
    (file: File): boolean => {
      if (!accept) return true;
      const exts = accept.split(',').map((e) => e.trim().toLowerCase());
      const name = file.name.toLowerCase();
      return exts.some((ext) => name.endsWith(ext));
    },
    [accept]
  );

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (disabled) return;
      const files = Array.from(e.dataTransfer.items);
      const valid = files.every((item) => {
        if (accept) {
          return true; // Can't fully check until drop
        }
        return item.kind === 'file';
      });
      setIsDragOver(true);
      setIsDragInvalid(!valid);
    },
    [disabled, accept]
  );

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
    setIsDragInvalid(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      setIsDragInvalid(false);
      if (disabled) return;

      const files = Array.from(e.dataTransfer.files).filter(checkAccepted);
      if (files.length > 0) {
        onFiles(multiple ? files : [files[0]]);
      }
    },
    [disabled, checkAccepted, onFiles, multiple]
  );

  const handleInputChange: InputHTMLAttributes<HTMLInputElement>['onChange'] = (e) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onFiles(multiple ? files : [files[0]]);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={label}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) inputRef.current?.click();
      }}
      className={cn(
        'relative flex flex-col items-center justify-center gap-3',
        'rounded-xl border-2 border-dashed p-8 text-center',
        'transition-all duration-200 cursor-pointer select-none',
        !isDragOver && !disabled && 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-800/30',
        isDragOver && !isDragInvalid && 'border-blue-500 bg-blue-500/5 scale-[1.01]',
        isDragOver && isDragInvalid && 'border-red-500 bg-red-500/5',
        disabled && 'opacity-50 cursor-not-allowed border-zinc-800',
        className
      )}
    >
      <div
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-full',
          'transition-colors duration-200',
          isDragOver && !isDragInvalid ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-800 text-zinc-400',
          isDragInvalid && 'bg-red-500/20 text-red-400'
        )}
      >
        {isDragInvalid ? <FileX size={24} /> : <Upload size={24} />}
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-200">{isDragInvalid ? 'Invalid file type' : label}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{sublabel}</p>
        {accept && (
          <p className="text-xs text-zinc-600 mt-1">
            Accepted: {accept.split(',').map((e) => e.trim()).join(', ')}
          </p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleInputChange}
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
}
