import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class SMSAdapter extends BaseEJSAdapter {
  id = 'sms';
  name = 'Sega Master System';
  manufacturer = 'Sega';
  year = 1985;
  supportedExtensions = ['.sms'];
  maxPlayers = 2;
  ejsCore = 'genesis_plus_gx';
}
