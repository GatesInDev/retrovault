import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Game Boy Adapter — Nintendo Game Boy (1989)
 *
 * Would integrate with a Gambatte or SameBoy WASM core.
 * Original GB has a 160x144 resolution with 4 shades of green.
 */
export class GBAdapter extends BaseAdapter {
  id = 'gb';
  name = 'Game Boy';
  manufacturer = 'Nintendo';
  year = 1989;
  supportedExtensions = ['.gb'];
  maxPlayers = 2;

  protected renderFrame(frame: number): void {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = this.canvas;
    const t = frame * 0.02;

    // Classic GB 4-shade green palette
    const palette = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'];
    const tileSize = Math.floor(width / 20);

    for (let y = 0; y < height; y += tileSize) {
      for (let x = 0; x < width; x += tileSize) {
        const idx = Math.floor((Math.sin((x + y + frame) * 0.1) + 1) * 1.5) % 4;
        ctx.fillStyle = palette[idx];
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }

    ctx.fillStyle = palette[3];
    ctx.font = `bold ${Math.floor(height * 0.07)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME BOY', width / 2, height / 2);
    ctx.fillStyle = palette[0];
    ctx.fillText('Test Pattern', width / 2, height / 2 + Math.floor(height * 0.1));

    // Animated cursor
    const cx = (Math.sin(t) * 0.3 + 0.5) * width;
    const cy = (Math.cos(t * 0.8) * 0.3 + 0.5) * height;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = palette[3];
    ctx.fill();
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 300));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 160;
    this.canvas.height = 144;

    this.startFPSTracking();
    this.emit('start');
  }
}
