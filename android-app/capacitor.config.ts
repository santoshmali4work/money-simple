import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.moneysimple.app',
  appName: 'Money Simple',
  webDir: 'www',
  android: {
    allowMixedContent: false
  }
};

export default config;
