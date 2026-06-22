import { BaseEJSAdapter } from '@/emulators/base/BaseEJSAdapter';

export class PS1Adapter extends BaseEJSAdapter {
  id = 'ps1';
  name = 'PlayStation 1';
  manufacturer = 'Sony';
  year = 1994;
  supportedExtensions = ['.iso', '.bin', '.cue'];
  maxPlayers = 2;
  ejsCore = 'pcsx_rearmed';
}
