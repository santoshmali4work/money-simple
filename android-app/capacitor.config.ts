import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.moneysimple.app',
  appName: 'Money Simple',
  webDir: 'www',
  android: {
    allowMixedContent: false
  },
  plugins: {
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#f5f7f4',
      overlaysWebView: false
    }
  }
};

export default config;
