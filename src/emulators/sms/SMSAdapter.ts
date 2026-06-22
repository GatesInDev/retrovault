import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * Sega Master System Adapter — Sega Master System (1985)
 *
 * Would integrate with a Gearsystem or SMS Plus WASM core.
 * SMS has 256x192 (or 256x224) resolution with a Z80 CPU.
 */
export class SMSAdapter extends BaseAdapter {
  id = 'sms';
  name = 'Sega Master System';
  manufacturer = 'Sega';
  year = 1985;
  supportedExtensions = ['.sms'];
  maxPlayers = 2;

  async loadROM(file: File): Promise<void> {
    this.romFile = file;
    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;
    this.canvas.width = 256;
    this.canvas.height = 192;

    this.startFPSTracking();
    this.emit('start');
  }
}
