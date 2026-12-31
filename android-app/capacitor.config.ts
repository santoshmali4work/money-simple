import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.moneysimple.app',
  appName: 'Money Simple',
  webDir: 'www',
  android: { allowMixedContent: false },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#f7f8f5',
      overlaysWebView: false
    }
  }
};
export default config;
