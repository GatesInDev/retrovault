import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Game Boy Advance Adapter — Nintendo Game Boy Advance (2001)
 *
 * Would integrate with mGBA or VisualBoyAdvance-M WASM core.
 * GBA has 240x160 resolution with 15-bit color and an ARM7TDMI CPU.
 */
export class GBAAdapter extends BaseAdapter {
  id = 'gba';
  name = 'Game Boy Advance';
  manufacturer = 'Nintendo';
  year = 2001;
  supportedExtensions = ['.gba'];
  maxPlayers = 1;

  protected isColorVariant(): boolean {
    return true;
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 450));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 240;
    this.canvas.height = 160;

    this.startFPSTracking();
    this.emit('start');
  }
}
