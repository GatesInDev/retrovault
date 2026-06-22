import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Sega Genesis / Mega Drive Adapter (1988)
 *
 * Would integrate with Genesis Plus GX WASM core.
 * Genesis has 320x224 (or 320x240) resolution with a 68000 CPU + Z80 co-processor.
 */
export class GenesisAdapter extends BaseAdapter {
  id = 'genesis';
  name = 'Mega Drive';
  manufacturer = 'Sega';
  year = 1988;
  supportedExtensions = ['.md', '.gen', '.bin'];
  maxPlayers = 2;

  protected isColorVariant(): boolean {
    return true;
  }

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 400));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 320;
    this.canvas.height = 224;

    this.startFPSTracking();
    this.emit('start');
  }
}
