import { BaseAdapter } from './BaseAdapter';

const EJS_CDN = 'https://cdn.emulatorjs.org/stable/data/';
const EJS_LOADER_ID = 'ejs-loader-script';

declare global {
  interface Window {
    EJS_player: string;
    EJS_core: string;
    EJS_gameUrl: string;
    EJS_gameName: string;
    EJS_pathtodata: string;
    EJS_startOnLoaded: boolean;
    EJS_Buttons: Record<string, boolean>;
    EJS_ready: (() => void) | undefined;
    EJS_GameManager:
      | {
          pause(): void;
          play(): void;
          exit(): void;
          restart?(): void;
          saveState(slot?: number): void;
          loadState(slot?: number): void;
          getFPS?(): number;
        }
      | undefined;
  }
}

/**
 * Base adapter for all consoles powered by EmulatorJS.
 * Subclasses only need to declare `ejsCore` — everything else is handled here.
 *
 * Architecture:
 *  setCanvas(canvas) → creates an absolutely-positioned EJS container inside
 *                      the same parent div, hides our canvas element.
 *  start()           → initialises EmulatorJS in that container via CDN loader.
 *  pause/resume      → delegates to window.EJS_GameManager.
 *  stop/dispose      → hides container, exits EJS, cleans up globals.
 */
export abstract class BaseEJSAdapter extends BaseAdapter {
  abstract ejsCore: string;

  private ejsContainer: HTMLDivElement | null = null;
  private objectUrl: string | null = null;

  override setCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;

    const parent = canvas.parentElement;
    if (!parent) return;

    // Ensure parent is a positioning context
    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }

    // Hide our placeholder canvas — EJS renders its own
    canvas.style.opacity = '0';
    canvas.style.pointerEvents = 'none';

    // Create EJS container overlaid on the canvas area (below our overlays)
    const div = document.createElement('div');
    div.id = `ejs-${this.id}-${Date.now()}`;
    div.style.cssText =
      'position:absolute;inset:0;z-index:5;background:#000;display:none;overflow:hidden;';
    parent.appendChild(div);
    this.ejsContainer = div;
  }

  override async loadROM(file: File): Promise<void> {
    this.romFile = file;
    this.emit('romLoaded', file.name);
  }

  override async start(): Promise<void> {
    if (!this.romFile) throw new Error('No ROM loaded');
    if (!this.ejsContainer) throw new Error('No EJS container — setCanvas must be called first');

    this.running = true;
    this.paused = false;

    // Reveal EJS container, hide placeholder canvas
    this.ejsContainer.style.display = 'block';
    if (this.canvas) {
      this.canvas.style.opacity = '0';
      this.canvas.style.pointerEvents = 'none';
    }

    await this.initEJS();
    this.emit('start');
  }

  private async initEJS(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      // Clean up any previous EJS instance
      if (window.EJS_GameManager) {
        try { window.EJS_GameManager.exit(); } catch { /* ignore */ }
        window.EJS_GameManager = undefined;
      }
      // Clear container HTML from a previous run
      if (this.ejsContainer) this.ejsContainer.innerHTML = '';

      // Revoke any previous object URL
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
        this.objectUrl = null;
      }

      // Create object URL for the ROM file
      this.objectUrl = URL.createObjectURL(this.romFile!);

      const timeout = setTimeout(() => {
        reject(new Error('EmulatorJS timed out after 60 s — check your network connection'));
      }, 60_000);

      // Set EJS globals before loading the script
      window.EJS_player = `#${this.ejsContainer!.id}`;
      window.EJS_core = this.ejsCore;
      window.EJS_gameUrl = this.objectUrl;
      window.EJS_gameName = this.romFile!.name;
      window.EJS_pathtodata = EJS_CDN;
      window.EJS_startOnLoaded = true;
      // Disable EJS virtual gamepad — we supply our own TouchControls
      (window as any).EJS_VirtualGamepad = false;
      // Hide EJS's native control bar — we provide our own controls
      window.EJS_Buttons = {
        playPause: false,
        restart: false,
        mute: false,
        settings: true,    // keep: core-specific options (filters, etc.)
        fullscreen: false,  // we handle fullscreen
        saveState: false,
        loadState: false,
        gamepad: false,
        cheat: false,
        volume: true,      // keep: quick access
        saveSavFiles: false,
        loadSavFiles: false,
        screenshot: false,
        cacheManager: false,
      };
      window.EJS_ready = () => {
        clearTimeout(timeout);
        resolve();
      };

      // Remove stale loader script (EJS appends globals on load)
      document.getElementById(EJS_LOADER_ID)?.remove();

      const script = document.createElement('script');
      script.id = EJS_LOADER_ID;
      script.src = `${EJS_CDN}loader.js`;
      script.onerror = () => {
        clearTimeout(timeout);
        reject(
          new Error(
            'Failed to load EmulatorJS from CDN. Check your internet connection and try again.'
          )
        );
      };
      document.head.appendChild(script);
    });
  }

  override pause(): void {
    this.paused = true;
    try { window.EJS_GameManager?.pause(); } catch { /* ignore */ }
    this.emit('pause');
  }

  override resume(): void {
    if (!this.running) return;
    this.paused = false;
    try { window.EJS_GameManager?.play(); } catch { /* ignore */ }
    this.emit('resume');
  }

  override stop(): void {
    this.running = false;
    this.paused = false;
    try { window.EJS_GameManager?.pause(); } catch { /* ignore */ }

    // Hide EJS, restore placeholder canvas so EmulatorScreen idle overlay shows
    if (this.ejsContainer) this.ejsContainer.style.display = 'none';
    if (this.canvas) {
      this.canvas.style.opacity = '';
      this.canvas.style.pointerEvents = '';
      const ctx = this.canvas.getContext('2d');
      ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.emit('stop');
  }

  override reset(): void {
    // Prefer EJS's built-in restart (instant, no CDN re-download)
    if (window.EJS_GameManager?.restart) {
      try {
        window.EJS_GameManager.restart();
        this.emit('reset');
        return;
      } catch { /* fall through */ }
    }
    // Fallback: stop then restart asynchronously
    this.stop();
    void this.start().catch(console.error);
    this.emit('reset');
  }

  override getFPS(): number {
    if (!this.running || this.paused) return 0;
    try {
      return window.EJS_GameManager?.getFPS?.() ?? 60;
    } catch {
      return 60;
    }
  }

  override async saveState(slot = 0): Promise<Uint8Array> {
    try { window.EJS_GameManager?.saveState(slot); } catch { /* ignore */ }
    // EJS stores states in its own IDB; return lightweight metadata for our records
    const meta = JSON.stringify({
      consoleId: this.id,
      slot,
      timestamp: Date.now(),
      engine: 'emulatorjs',
    });
    return new TextEncoder().encode(meta);
  }

  override async loadState(_data: Uint8Array, slot = 0): Promise<void> {
    try { window.EJS_GameManager?.loadState(slot); } catch { /* ignore */ }
    this.emit('stateLoaded', slot);
  }

  override dispose(): void {
    this.stop();
    try { window.EJS_GameManager?.exit(); } catch { /* ignore */ }

    this.ejsContainer?.remove();
    this.ejsContainer = null;

    document.getElementById(EJS_LOADER_ID)?.remove();

    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }

    // Clean up EJS globals
    const ejsKeys = [
      'EJS_player', 'EJS_core', 'EJS_gameUrl', 'EJS_gameName',
      'EJS_pathtodata', 'EJS_startOnLoaded', 'EJS_Buttons', 'EJS_ready',
      'EJS_GameManager', 'EJS_VirtualGamepad',
    ] as const;
    for (const key of ejsKeys) {
      try { delete (window as any)[key]; } catch { /* ignore */ }
    }

    // Restore canvas
    if (this.canvas) {
      this.canvas.style.opacity = '';
      this.canvas.style.pointerEvents = '';
    }

    this.canvas = null;
    this.audioCtx = null;
    this.romFile = null;
    this.running = false;
    this.paused = false;
  }

  // EJS handles rendering — prevent BaseAdapter's test-pattern loop
  protected override renderFrame(_frame: number): void { /* no-op */ }
}
