import type { EmulatorAdapter } from '@/types/emulator';

type EventCallback = (...args: unknown[]) => void;

/**
 * Abstract base class for all emulator adapters.
 * Provides common functionality: FPS tracking, event emission, canvas/audio management.
 */
export abstract class BaseAdapter implements EmulatorAdapter {
  abstract id: string;
  abstract name: string;
  abstract manufacturer: string;
  abstract year: number;
  abstract supportedExtensions: string[];
  abstract maxPlayers: number;

  protected canvas: HTMLCanvasElement | null = null;
  protected audioCtx: AudioContext | null = null;
  protected romFile: File | null = null;
  protected running = false;
  protected paused = false;

  // FPS tracking
  private frameCount = 0;
  private lastFPSTime = 0;
  private currentFPS = 0;
  private animFrameId: number | null = null;

  // Event emitter
  private listeners = new Map<string, EventCallback[]>();

  // Test pattern animation state
  private patternFrame = 0;

  setCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
  }

  setAudioContext(ctx: AudioContext): void {
    this.audioCtx = ctx;
  }

  getFPS(): number {
    return this.currentFPS;
  }

  on(event: string, cb: EventCallback): void {
    const arr = this.listeners.get(event) ?? [];
    arr.push(cb);
    this.listeners.set(event, arr);
  }

  off(event: string, cb: EventCallback): void {
    const arr = this.listeners.get(event) ?? [];
    this.listeners.set(event, arr.filter((fn) => fn !== cb));
  }

  protected emit(event: string, ...args: unknown[]): void {
    (this.listeners.get(event) ?? []).forEach((cb) => cb(...args));
  }

  protected startFPSTracking(): void {
    this.lastFPSTime = performance.now();
    this.frameCount = 0;

    const tick = (now: number) => {
      if (!this.running || this.paused) return;

      this.frameCount++;
      const elapsed = now - this.lastFPSTime;
      if (elapsed >= 1000) {
        this.currentFPS = Math.round((this.frameCount * 1000) / elapsed);
        this.frameCount = 0;
        this.lastFPSTime = now;
        this.emit('fps', this.currentFPS);
      }

      this.renderFrame(this.patternFrame++);
      this.animFrameId = requestAnimationFrame(tick);
    };

    this.animFrameId = requestAnimationFrame(tick);
  }

  protected stopFPSTracking(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.currentFPS = 0;
    this.frameCount = 0;
  }

  /**
   * Renders a test pattern frame on the canvas.
   * Override in real adapters to draw actual emulator output.
   */
  protected renderFrame(frame: number): void {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = this.canvas;
    const t = frame * 0.02;

    // Animated color bars — classic test pattern
    const bars = 8;
    const barW = width / bars;
    const colors = [
      '#FF4444', '#FF8800', '#FFFF00', '#44FF44',
      '#00FFFF', '#4444FF', '#FF44FF', '#FFFFFF',
    ];

    for (let i = 0; i < bars; i++) {
      const hue = ((i / bars) * 360 + frame * 2) % 360;
      ctx.fillStyle = this.isColorVariant() ? `hsl(${hue}, 80%, 50%)` : colors[i];
      ctx.fillRect(i * barW, 0, barW, height * 0.75);
    }

    // Scanline effect
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let y = 0; y < height * 0.75; y += 4) {
      ctx.fillRect(0, y, width, 2);
    }

    // Lower section gradient
    const grad = ctx.createLinearGradient(0, height * 0.75, 0, height);
    grad.addColorStop(0, '#111111');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, height * 0.75, width, height * 0.25);

    // Console name text
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `bold ${Math.floor(height * 0.06)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.name} — Test Pattern`, width / 2, height * 0.87);

    // Animated dot
    const dotX = (Math.sin(t) * 0.4 + 0.5) * width;
    const dotY = (Math.cos(t * 0.7) * 0.4 + 0.5) * height * 0.75;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fill();
  }

  /** Override in color-capable consoles for hue rotation */
  protected isColorVariant(): boolean {
    return false;
  }

  abstract loadROM(file: File): Promise<void>;
  abstract start(): Promise<void>;

  pause(): void {
    this.paused = true;
    this.stopFPSTracking();
    this.emit('pause');
  }

  resume(): void {
    if (!this.running) return;
    this.paused = false;
    this.startFPSTracking();
    this.emit('resume');
  }

  stop(): void {
    this.running = false;
    this.paused = false;
    this.stopFPSTracking();
    this.emit('stop');
    if (this.canvas) {
      const ctx = this.canvas.getContext('2d');
      ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  reset(): void {
    const wasRunning = this.running;
    this.stop();
    if (wasRunning && this.romFile) {
      this.start();
    }
    this.emit('reset');
  }

  async saveState(slot = 0): Promise<Uint8Array> {
    // In a real adapter, serialize emulator memory/registers
    // Here we return a mock snapshot with metadata
    const meta = JSON.stringify({
      consoleId: this.id,
      slot,
      timestamp: Date.now(),
      romName: this.romFile?.name ?? 'unknown',
    });
    const encoder = new TextEncoder();
    return encoder.encode(meta);
  }

  async loadState(data: Uint8Array, _slot = 0): Promise<void> {
    // In a real adapter, restore emulator memory/registers from data
    // Here we just validate the data is plausibly a save state
    const decoder = new TextDecoder();
    try {
      const meta = JSON.parse(decoder.decode(data));
      if (meta.consoleId !== this.id) {
        throw new Error(`Save state is for ${meta.consoleId}, not ${this.id}`);
      }
    } catch {
      // Non-JSON state data — assume binary WASM state, accept it
    }
    this.emit('stateLoaded', _slot);
  }

  dispose(): void {
    this.stop();
    this.listeners.clear();
    this.canvas = null;
    this.audioCtx = null;
    this.romFile = null;
  }
}
