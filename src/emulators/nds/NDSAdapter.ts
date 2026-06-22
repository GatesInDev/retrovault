import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class NDSAdapter extends BaseEJSAdapter {
  id = 'nds';
  name = 'Nintendo DS';
  manufacturer = 'Nintendo';
  year = 2004;
  supportedExtensions = ['.nds'];
  maxPlayers = 8;
  ejsCore = 'desmume2015';
}
