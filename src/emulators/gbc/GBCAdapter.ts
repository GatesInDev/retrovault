import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class GBCAdapter extends BaseEJSAdapter {
  id = 'gbc';
  name = 'Game Boy Color';
  manufacturer = 'Nintendo';
  year = 1998;
  supportedExtensions = ['.gbc'];
  maxPlayers = 2;
  ejsCore = 'gambatte';
}
