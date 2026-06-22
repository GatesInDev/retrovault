import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * PlayStation 1 Adapter — Sony PlayStation (1994)
 *
 * Would integrate with PCSX-Redux or Beetle PSX WASM core.
 * PS1 has a MIPS R3000A CPU, custom GPU supporting 3D polygons,
 * and a CD-ROM drive. Typical resolution: 320x240 or 640x480.
 */
export class PS1Adapter extends BaseAdapter {
  id = 'ps1';
  name = 'PlayStation 1';
  manufacturer = 'Sony';
  year = 1994;
  supportedExtensions = ['.iso', '.bin', '.cue'];
  maxPlayers = 2;

  protected isColorVariant(): boolean {
    return true;
  }

  protected renderFrame(frame: number): void {
    if (!this.canvas) return;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = this.canvas;
    const t = frame * 0.015;

    // PS1-style 3D polygon simulation
    ctx.fillStyle = '#000011';
    ctx.fillRect(0, 0, width, height);

    // Rotating "3D" polygon grid
    const centerX = width / 2;
    const centerY = height / 2;
    const gridSize = 6;
    const cellW = width / gridSize;
    const cellH = height / gridSize;

    for (let gx = 0; gx < gridSize; gx++) {
      for (let gy = 0; gy < gridSize; gy++) {
        const hue = ((gx + gy + frame * 0.5) * 30) % 360;
        const brightness = 30 + Math.sin(t + gx * 0.5 + gy * 0.3) * 20;
        ctx.fillStyle = `hsl(${hue}, 60%, ${brightness}%)`;

        const x = gx * cellW + cellW * 0.1;
        const y = gy * cellH + cellH * 0.1;
        const w = cellW * 0.8;
        const h = cellH * 0.8;

        // Skew for fake 3D
        const skew = Math.sin(t + gx * 0.3) * 5;
        ctx.beginPath();
        ctx.moveTo(x + skew, y);
        ctx.lineTo(x + w + skew, y);
        ctx.lineTo(x + w - skew, y + h);
        ctx.lineTo(x - skew, y + h);
        ctx.closePath();
        ctx.fill();
      }
    }

    // PlayStation logo text
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = `bold ${Math.floor(height * 0.07)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PlayStation', width / 2, height / 2);
    ctx.font = `${Math.floor(height * 0.04)}px sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('Test Pattern', width / 2, height / 2 + Math.floor(height * 0.09));
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    // PS1 images are large, simulate longer load time
    await new Promise<void>((resolve) => setTimeout(resolve, 800));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 320;
    this.canvas.height = 240;

    this.startFPSTracking();
    this.emit('start');
  }
}
