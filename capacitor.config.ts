import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tradelab.app',
  appName: 'TradeLab',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    // Le client HTTP natif permet à l'APK d'interroger directement Yahoo Finance (sans CORS).
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
