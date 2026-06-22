import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class GBAdapter extends BaseEJSAdapter {
  id = 'gb';
  name = 'Game Boy';
  manufacturer = 'Nintendo';
  year = 1989;
  supportedExtensions = ['.gb'];
  maxPlayers = 2;
  ejsCore = 'gambatte';
}
