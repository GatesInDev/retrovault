import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class GenesisAdapter extends BaseEJSAdapter {
  id = 'genesis';
  name = 'Mega Drive';
  manufacturer = 'Sega';
  year = 1988;
  supportedExtensions = ['.md', '.gen', '.bin'];
  maxPlayers = 2;
  ejsCore = 'genesis_plus_gx';
}
