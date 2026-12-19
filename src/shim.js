import { Capacitor } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { createWebBluetooth } from './shim-core.js';

// Di dalam APK (WebView Android) tidak ada Web Bluetooth -> pasang jembatan ke plugin native.
if (Capacitor.isNativePlatform()) {
  window.__NATIVE_APP = true;
  Object.defineProperty(navigator, 'bluetooth', { value: createWebBluetooth(BleClient), configurable: true });
}
