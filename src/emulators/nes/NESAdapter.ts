import { BaseAdapter } from '@/emulators/base/BaseAdapter';

/**
 * NES Adapter — Nintendo Entertainment System (1983)
 *
 * Integration pattern:
 * In production, this adapter would load the EmulatorJS NES core (a WASM binary)
 * and feed ROM data to it. The WASM core handles the actual 6502 CPU emulation,
 * PPU rendering, and APU audio synthesis.
 *
 * Architecture:
 *   loadROM() → fetch/load WASM core → pass ROM bytes to core
 *   start()   → core.run() → callbacks fire per frame → renderFrame()
 *
 * Here we implement the full adapter lifecycle with a test pattern renderer
 * so the canvas wiring and state management can be validated without WASM.
 */
export class NESAdapter extends BaseAdapter {
  id = 'nes';
  name = 'Nintendo NES';
  manufacturer = 'Nintendo';
  year = 1983;
  supportedExtensions = ['.nes'];
  maxPlayers = 2;

  // In production: store the loaded WASM core instance
  // private core: NESCore | null = null;

  async loadROM(file: File): Promise<void> {
    this.romFile = file;

    // Validate NES ROM header (iNES format)
    const buffer = await file.arrayBuffer();
    const header = new Uint8Array(buffer, 0, 4);
    const isINES = header[0] === 0x4e && header[1] === 0x45 && header[2] === 0x53 && header[3] === 0x1a;

    if (file.size > 0 && !isINES) {
      console.warn('[NESAdapter] File does not have iNES header — proceeding anyway for demo purposes');
    }

    // In production:
    // const coreUrl = '/emulatorjs/cores/nes_libretro.wasm';
    // this.core = await loadEmulatorJSCore(coreUrl);
    // await this.core.loadROM(new Uint8Array(buffer));

    // Simulate core loading delay
    await new Promise<void>((resolve) => setTimeout(resolve, 400));
    this.emit('romLoaded', file.name);
  }

  async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.canvas) throw new Error('No canvas set');

    this.running = true;
    this.paused = false;

    // Set NES native resolution
    this.canvas.width = 256;
    this.canvas.height = 240;

    // In production: this.core.start(this.canvas, this.audioCtx)
    this.startFPSTracking();
    this.emit('start');
  }
}
