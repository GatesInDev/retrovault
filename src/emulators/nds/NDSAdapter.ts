import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Nintendo DS Adapter (2004)
 *
 * Would integrate with melonDS or DeSmuME WASM core.
 * NDS has two 256x192 screens, ARM9 + ARM7 CPUs, touch screen on bottom.
 */
export class NDSAdapter extends BaseAdapter {
  id = 'nds';
  name = 'Nintendo DS';
  manufacturer = 'Nintendo';
  year = 2004;
  supportedExtensions = ['.nds'];
  maxPlayers = 8; // local wireless

  protected isColorVariant(): boolean {
    return true;
  }

  protected renderFrame(frame: number): void {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = this.canvas;
    const screenH = height / 2;
    const t = frame * 0.02;

    // Top screen
    const grad1 = ctx.createLinearGradient(0, 0, width, screenH);
    grad1.addColorStop(0, `hsl(${(frame * 1.5) % 360}, 70%, 30%)`);
    grad1.addColorStop(1, `hsl(${(frame * 1.5 + 120) % 360}, 70%, 20%)`);
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, width, screenH);

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `bold ${Math.floor(screenH * 0.12)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOP SCREEN', width / 2, screenH / 2);

    // Divider
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, screenH - 2, width, 4);

    // Bottom screen (touch)
    const grad2 = ctx.createLinearGradient(0, screenH, width, height);
    grad2.addColorStop(0, `hsl(${(frame * 1.5 + 240) % 360}, 70%, 25%)`);
    grad2.addColorStop(1, `hsl(${(frame * 1.5 + 300) % 360}, 70%, 15%)`);
    ctx.fillStyle = grad2;
    ctx.fillRect(0, screenH + 2, width, screenH - 2);

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('TOUCH SCREEN', width / 2, screenH + screenH / 2);

    // Animated touch indicator
    const tx = (Math.sin(t) * 0.4 + 0.5) * width;
    const ty = screenH + (Math.cos(t * 0.6) * 0.3 + 0.5) * screenH;
    ctx.beginPath();
    ctx.arc(tx, ty, 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    // Stacked dual screens
    this.canvas.width = 256;
    this.canvas.height = 384; // 192 * 2

    this.startFPSTracking();
    this.emit('start');
  }
}
