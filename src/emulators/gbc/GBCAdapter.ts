import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Game Boy Color Adapter — Nintendo Game Boy Color (1998)
 *
 * Would integrate with Gambatte-dx or SameBoy WASM core.
 * GBC has 160x144 resolution with full 15-bit color (32768 colors).
 */
export class GBCAdapter extends BaseAdapter {
  id = 'gbc';
  name = 'Game Boy Color';
  manufacturer = 'Nintendo';
  year = 1998;
  supportedExtensions = ['.gbc'];
  maxPlayers = 2;

  protected isColorVariant(): boolean {
    return true;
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
