// Dummy backend API endpoints for AuraSafe Frontend
// Matches the REST API architecture described in the PPT (ESP32-C3 -> BLE -> PWA -> Cloud Backend)

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const mockDb = {
  user: {
    name: 'Priya',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    role: 'Admin',
  },
  elder: {
    name: 'Amma',
    age: 68,
    gender: 'Female',
    bloodGroup: 'O+',
    relation: 'Daughter',
    address: '123, Anna Nagar, Chennai',
    notes: 'Mild hypertension; morning walk 7:10 AM at Tower Park',
    status: 'safe',
    lastLocation: 'At home',
    lastSync: '10:24 AM',
  },
  vitals: {
    heartRate: 72,
    spo2: 98,
    skinTemp: 33.4,
    voc: 320,
    roomTemp: 41,
    humidity: 58,
    gasStatus: 'Watch',
    abnormalNote: 'HR 118 bpm yesterday 6 PM',
    spo2Stats: { highest: 99, average: 96, lowest: 94 },
    trends: {
      hr: [68, 72, 75, 70, 79, 74, 72],
      spo2: [96, 97, 98, 97, 96, 98, 98],
      temp: [33.1, 33.2, 33.4, 33.5, 33.3, 33.2, 33.4],
      voc: [180, 210, 250, 290, 320, 275, 240],
    },
    pastReadings: [
      { date: '23 Dec', summary: 'HR 74 • SpO₂ 97% • 33.2°C' },
      { date: '22 Dec', summary: 'HR 76 • SpO₂ 96% • 33.5°C' },
      { date: '21 Dec', summary: 'HR 71 • SpO₂ 98% • 33.1°C' },
    ],
  },
  device: {
    name: 'AuraSafe Band',
    id: 'AS-C3-0142',
    mcu: 'ESP32-C3 SuperMini',
    connected: true,
    battery: 85,
    lastSync: '10:24 AM',
    disconnectAlerts: true,
    sensors: [
      { key: 'ppg', name: 'Heart rate & SpO₂', detail: 'MAX30102 • Working OK', status: 'OK' },
      { key: 'temp', name: 'Temperature', detail: '10 kΩ NTC • Working OK', status: 'OK' },
      { key: 'gps', name: 'GPS (via Phone)', detail: 'Active • Working OK', status: 'OK' },
      { key: 'imu', name: 'Fall sensor', detail: 'MPU6050 @ 50 Hz • Working OK', status: 'OK' },
      { key: 'env', name: 'Air quality & VOC', detail: 'BME680 • Working OK', status: 'OK' },
    ],
  },
  location: {
    lat: 13.085,
    lng: 80.2101,
    area: 'Anna Nagar',
    zone: 'Safe zone',
    lastKnown: 'Home',
    timestamp: '24 Dec, 10:24 AM',
    history: [
      { place: 'Home', time: '10:24 AM • now', icon: 'home' },
      { place: 'Tower Park', time: '7:10 – 7:55 AM', icon: 'park' },
      { place: 'Home', time: 'Overnight', icon: 'home' },
    ],
  },
  alerts: [
    {
      id: 'a1',
      title: 'Fall detected',
      time: '10:24 AM • not acknowledged',
      severity: 'Critical',
      open: true,
      detail: 'Amma • 10:24 AM • Home',
      verified: true,
      hmac: 'HMAC-SHA-256 verified',
    },
    {
      id: 'a2',
      title: 'High temperature / gas',
      time: 'Kitchen • where sensor supported',
      severity: 'Warning',
      open: true,
      detail: 'VOC 320 ppb • Room 41°C',
      verified: true,
    },
    {
      id: 'a3',
      title: 'Abnormal heart rate',
      time: 'Acknowledged by Ramesh',
      severity: 'Warning',
      open: true,
      detail: 'HR 118 bpm yesterday 6 PM',
      verified: true,
    },
    {
      id: 'a4',
      title: 'Low battery',
      time: 'Resolved 8:00 AM',
      severity: 'Normal',
      open: false,
      detail: 'Charged to 85%',
      verified: true,
    },
  ],
  fallHistory: [
    { id: 'f1', date: '24 Dec, 10:24 AM', note: 'Acknowledged by Priya', status: 'Open', severity: 'Critical' },
    { id: 'f2', date: '10 Dec, 4:02 PM', note: 'Cancelled on bracelet', status: 'Cancelled', severity: 'Normal' },
    { id: 'f3', date: '2 Nov, 7:15 AM', note: 'False alarm', status: 'Resolved', severity: 'Normal' },
  ],
  security: {
    status: 'Protected',
    hmacValid: true,
    hashChainIntact: true,
    detections: [
      { id: 's1', title: 'Sensor tampering', sub: 'None today', level: 'Clear' },
      { id: 's2', title: 'Suspicious activity', sub: '1 unusual sign in', level: 'Warning' },
      { id: 's3', title: 'Authentication failures', sub: '2 failed attempts', level: 'Warning' },
      { id: 's4', title: 'Replay attack', sub: '1 packet blocked', level: 'Critical' },
    ],
    incidents: [
      { id: 'i1', title: 'Replay attack blocked', sub: '24 Dec • 09:02', severity: 'High' },
      { id: 'i2', title: 'Authentication failure', sub: '23 Dec • 21:40', severity: 'Medium' },
      { id: 'i3', title: 'Strap tamper', sub: '18 Dec • resolved', severity: 'Low' },
    ],
  },
  careCircle: [
    { id: 'c1', name: 'Priya • Daughter', phone: '+91 98765 43210', role: 'Admin' },
    { id: 'c2', name: 'Ramesh • Son', phone: '+91 87654 32109', role: 'Responder' },
    { id: 'c3', name: 'Dr. Meena', phone: '+91 91234 56789', role: 'Viewer' },
  ],
  thresholds: {
    hrMin: 60,
    hrMax: 100,
    spo2Min: 92,
    skinTempMax: 37.5,
    roomTempMax: 40,
  },
  smartHome: {
    enabled: true,
    devices: [
      { id: 'd1', name: 'Living room light', sub: 'On, 70%', on: true, color: 'teal' },
      { id: 'd2', name: 'Bedroom AC', sub: 'Off, room 29 °C', on: false, color: 'blue' },
      { id: 'd3', name: 'Fan', sub: 'Speed 3', on: true, color: 'yellow' },
      { id: 'd4', name: 'Alexa', sub: 'Voice reminders and SOS', on: true, color: 'teal' },
      { id: 'd5', name: 'Door sensor', sub: 'Main door closed', on: true, color: 'blue' },
    ],
    automations: [
      { id: 'au1', name: 'Night movement', sub: 'Turn on pathway light', on: true, color: 'teal' },
      { id: 'au2', name: 'Fall detected', sub: 'All lights on, Alexa alert', on: true, color: 'blue' },
      { id: 'au3', name: 'Room too hot', sub: 'AC on above 32 °C', on: false, color: 'yellow' },
    ],
  },
  notifications: {
    critical: true,
    warnings: true,
    dailySummary: false,
    history: [
      { id: 'n1', title: 'Fall detected', time: '10:24 AM', severity: 'Critical' },
      { id: 'n2', title: 'Bracelet disconnected', time: 'Yesterday 8:30 PM', severity: 'Warning' },
      { id: 'n3', title: 'Sync complete', time: 'Yesterday', severity: 'Normal' },
    ],
  },
};

export const api = {
  // Auth
  async signIn(email) {
    await delay(300);
    return { ok: true, user: { ...mockDb.user, email: email || mockDb.user.email }, token: 'dummy-jwt-token' };
  },
  async signUp(data) {
    await delay(300);
    return { ok: true, user: { ...mockDb.user, name: data.name || 'Priya', email: data.email } };
  },
  async verifyOtp(code) {
    await delay(250);
    return { ok: true, verified: code.length >= 4 };
  },
  async resetPassword() {
    await delay(250);
    return { ok: true, message: 'Password updated successfully' };
  },

  // Dashboard / Vitals
  async getDashboard() {
    await delay(150);
    return {
      user: mockDb.user,
      elder: mockDb.elder,
      vitals: mockDb.vitals,
      device: mockDb.device,
      security: mockDb.security,
      openAlerts: mockDb.alerts.filter((a) => a.open).length,
    };
  },
  async getVitals() {
    await delay(150);
    return { ...mockDb.vitals };
  },

  // Alerts / Emergency
  async getAlerts() {
    await delay(150);
    return { alerts: [...mockDb.alerts], fallHistory: [...mockDb.fallHistory] };
  },
  async acknowledgeAlert(id) {
    await delay(200);
    const alert = mockDb.alerts.find((a) => a.id === id);
    if (alert) {
      alert.time = `Acknowledged by ${mockDb.user.name}`;
      alert.open = false;
    }
    return { ok: true };
  },
  async triggerSOS() {
    await delay(200);
    const newAlert = {
      id: `sos-${Date.now()}`,
      title: 'Manual SOS triggered',
      time: 'Just now • sending encrypted packet',
      severity: 'Critical',
      open: true,
      detail: `${mockDb.elder.name} • Anna Nagar • Home`,
      verified: true,
    };
    mockDb.alerts.unshift(newAlert);
    return { ok: true, alert: newAlert };
  },
  async submitFeedback(payload) {
    await delay(200);
    return { ok: true, ...payload };
  },

  // Device / Location
  async getDeviceStatus() {
    await delay(150);
    return { ...mockDb.device };
  },
  async getLocation() {
    await delay(150);
    return { ...mockDb.location };
  },

  // Security / Environment
  async getSecurity() {
    await delay(150);
    return { ...mockDb.security };
  },

  // Care Circle & Profile
  async getCareCircle() {
    await delay(150);
    return [...mockDb.careCircle];
  },
  async addCareMember(member) {
    await delay(200);
    mockDb.careCircle.push({ id: `c-${Date.now()}`, ...member });
    return { ok: true };
  },
  async getThresholds() {
    await delay(120);
    return { ...mockDb.thresholds };
  },
  async saveThresholds(next) {
    await delay(200);
    Object.assign(mockDb.thresholds, next);
    return { ok: true, thresholds: { ...mockDb.thresholds } };
  },
  async saveElderProfile(profile) {
    await delay(200);
    Object.assign(mockDb.elder, profile);
    return { ok: true, elder: { ...mockDb.elder } };
  },

  // Smart Home
  async getSmartHome() {
    await delay(120);
    return { ...mockDb.smartHome };
  },
  async toggleSmartDevice(id) {
    await delay(120);
    const d = mockDb.smartHome.devices.find((x) => x.id === id);
    if (d) d.on = !d.on;
    return { ok: true };
  },
  async toggleAutomation(id) {
    await delay(120);
    const a = mockDb.smartHome.automations.find((x) => x.id === id);
    if (a) a.on = !a.on;
    return { ok: true };
  },

  // Notifications / Reports
  async getNotifications() {
    await delay(120);
    return { ...mockDb.notifications };
  },
  async generateReport(type, range) {
    await delay(300);
    return { ok: true, filename: `AuraSafe_${type}_${range}.pdf` };
  },
};
