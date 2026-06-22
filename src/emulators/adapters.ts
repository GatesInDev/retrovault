import type { EmulatorAdapter } from '@/types/emulator';

/**
 * Lazy factory — dynamically imports the correct adapter class per console ID.
 * This keeps each adapter's code out of the main bundle.
 */
export async function createAdapter(consoleId: string): Promise<EmulatorAdapter> {
  switch (consoleId) {
    case 'nes': {
      const { NESAdapter } = await import('./nes/NESAdapter');
      return new NESAdapter();
    }
    case 'snes': {
      const { SNESAdapter } = await import('./snes/SNESAdapter');
      return new SNESAdapter();
    }
    case 'gb': {
      const { GBAdapter } = await import('./gb/GBAdapter');
      return new GBAdapter();
    }
    case 'gbc': {
      const { GBCAdapter } = await import('./gbc/GBCAdapter');
      return new GBCAdapter();
    }
    case 'gba': {
      const { GBAAdapter } = await import('./gba/GBAAdapter');
      return new GBAAdapter();
    }
    case 'sms': {
      const { SMSAdapter } = await import('./sms/SMSAdapter');
      return new SMSAdapter();
    }
    case 'genesis': {
      const { GenesisAdapter } = await import('./genesis/GenesisAdapter');
      return new GenesisAdapter();
    }
    case 'nds': {
      const { NDSAdapter } = await import('./nds/NDSAdapter');
      return new NDSAdapter();
    }
    case 'ps1': {
      const { PS1Adapter } = await import('./ps1/PS1Adapter');
      return new PS1Adapter();
    }
    default:
      throw new Error(`Unknown console ID: ${consoleId}`);
  }
}
