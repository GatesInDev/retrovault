import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * SNES Adapter — Super Nintendo Entertainment System (1990)
 *
 * Would integrate with a Snes9x or bsnes WASM core via EmulatorJS.
 * The SNES runs a 65816 CPU at 3.58 MHz with a custom PPU supporting
 * Mode 7 rotation/scaling and multiple background layers.
 */
export class SNESAdapter extends BaseAdapter {
  id = 'snes';
  name = 'Super Nintendo';
  manufacturer = 'Nintendo';
  year = 1990;
  supportedExtensions = ['.smc', '.sfc'];
  maxPlayers = 2;

  protected isColorVariant(): boolean {
    return true;
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 256;
    this.canvas.height = 224;

    this.startFPSTracking();
    this.emit('start');
  }
}
