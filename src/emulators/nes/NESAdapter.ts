import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class NESAdapter extends BaseEJSAdapter {
  id = 'nes';
  name = 'Nintendo NES';
  manufacturer = 'Nintendo';
  year = 1983;
  supportedExtensions = ['.nes'];
  maxPlayers = 2;
  ejsCore = 'fceumm';
}
