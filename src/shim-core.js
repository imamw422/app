// Jembatan: membuat API "navigator.bluetooth" (Web Bluetooth) di atas plugin BLE native Capacitor,
// supaya index.html yang sama bisa jalan di APK tanpa diubah.
export function createWebBluetooth(BleClient) {
  let inited = false;

  class Emitter {
    constructor() { this._l = {}; }
    addEventListener(t, f) { (this._l[t] || (this._l[t] = [])).push(f); }
    removeEventListener(t, f) { this._l[t] = (this._l[t] || []).filter(x => x !== f); }
    dispatchEvent(ev) { (this._l[ev.type] || []).slice().forEach(f => { try { f(ev); } catch (e) { console.error(e); } }); return true; }
  }

  const toView = (data) => {
    if (data instanceof DataView) return data;
    if (ArrayBuffer.isView(data)) return new DataView(data.buffer, data.byteOffset, data.byteLength);
    return new DataView(data);
  };

  class Characteristic extends Emitter {
    constructor(dev, svcUuid, uuid) {
      super();
      this.device = dev; this.uuid = uuid; this._svc = svcUuid; this.value = null;
    }
    async startNotifications() {
      await BleClient.startNotifications(this.device.id, this._svc, this.uuid, (dv) => {
        this.value = dv;
        this.dispatchEvent({ type: 'characteristicvaluechanged', target: this });
      });
      return this;
    }
    async stopNotifications() {
      try { await BleClient.stopNotifications(this.device.id, this._svc, this.uuid); } catch (e) {}
      return this;
    }
    async _write(data, noResp) {
      const v = toView(data);
      const max = Math.max(20, (this.device._mtu || 23) - 3);   // aman bila MTU kecil
      for (let o = 0; o < v.byteLength; o += max) {
        const part = new DataView(v.buffer, v.byteOffset + o, Math.min(max, v.byteLength - o));
        if (noResp) await BleClient.writeWithoutResponse(this.device.id, this._svc, this.uuid, part);
        else await BleClient.write(this.device.id, this._svc, this.uuid, part);
      }
    }
    writeValueWithoutResponse(data) { return this._write(data, true); }
    writeValueWithResponse(data) { return this._write(data, false); }
    writeValue(data) { return this._write(data, true); }
  }

  class Service {
    constructor(dev, uuid) { this.device = dev; this.uuid = uuid; }
    async getCharacteristic(uuid) { return new Characteristic(this.device, this.uuid, uuid); }
  }

  class Device extends Emitter {
    constructor(info) {
      super();
      this.id = info.deviceId; this.name = info.name || ''; this._mtu = 23;
      const dev = this;
      this.gatt = {
        device: dev,
        connected: false,
        async connect() {
          try { await BleClient.disconnect(dev.id); } catch (e) {}   // bersihkan sisa koneksi lama (saran dokumentasi plugin)
          await BleClient.connect(dev.id, () => {
            dev.gatt.connected = false;
            dev.dispatchEvent({ type: 'gattserverdisconnected', target: dev });
          });
          dev.gatt.connected = true;
          try { dev._mtu = await BleClient.getMtu(dev.id); } catch (e) { dev._mtu = 23; }
          return dev.gatt;
        },
        async disconnect() {
          try { await BleClient.disconnect(dev.id); } catch (e) {}
          if (dev.gatt.connected) {
            dev.gatt.connected = false;
            dev.dispatchEvent({ type: 'gattserverdisconnected', target: dev });
          }
        },
        async getPrimaryService(uuid) { return new Service(dev, uuid); },
      };
    }
  }

  return {
    async requestDevice(options) {
      if (!inited) { await BleClient.initialize({ androidNeverForLocation: false }); inited = true; }
      const o = options || {};
      const services = [];
      let namePrefix;
      (o.filters || []).forEach(f => {
        (f.services || []).forEach(s => services.push(s));
        if (f.namePrefix) namePrefix = f.namePrefix;
      });
      const req = {};
      if (services.length) req.services = services;
      if (namePrefix) req.namePrefix = namePrefix;
      if (o.optionalServices) req.optionalServices = o.optionalServices;
      const info = await BleClient.requestDevice(req);
      return new Device(info);
    },
    async getAvailability() { return true; },
  };
}
