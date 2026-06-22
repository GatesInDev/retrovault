import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class GBAAdapter extends BaseEJSAdapter {
  id = 'gba';
  name = 'Game Boy Advance';
  manufacturer = 'Nintendo';
  year = 2001;
  supportedExtensions = ['.gba'];
  maxPlayers = 1;
  ejsCore = 'mgba';
}
