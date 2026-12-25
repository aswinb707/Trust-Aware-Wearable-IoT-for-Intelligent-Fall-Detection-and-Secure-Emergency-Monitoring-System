// Simulated BLE GATT service for ESP32-C3 SuperMini bracelet

export const bluetoothService = {
  isConnected: true,
  deviceName: 'AuraSafe Band',
  deviceId: 'AS-C3-0142',

  async connect() {
    await new Promise((r) => setTimeout(r, 700));
    this.isConnected = true;
    return {
      ok: true,
      deviceName: this.deviceName,
      deviceId: this.deviceId,
      encryption: 'AES-128 + HMAC-SHA-256',
    };
  },

  async disconnect() {
    this.isConnected = false;
    return { ok: true };
  },
};
