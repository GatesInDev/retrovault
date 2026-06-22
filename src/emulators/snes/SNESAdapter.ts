import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class SNESAdapter extends BaseEJSAdapter {
  id = 'snes';
  name = 'Super Nintendo';
  manufacturer = 'Nintendo';
  year = 1990;
  supportedExtensions = ['.smc', '.sfc'];
  maxPlayers = 2;
  ejsCore = 'snes9x';
}
