import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import SensorStatusCard from '../components/SensorStatusCard';

export default function DeviceStatusScreen({ mode = 'bracelet', onBack, showToast }) {
  const [device, setDevice] = useState(null);
  const [smartHome, setSmartHome] = useState(null);
  const [view, setView] = useState(mode);
  const [disconnectAlert, setDisconnectAlert] = useState(true);

  useEffect(() => {
    setView(mode);
    api.getDeviceStatus().then(setDevice);
    api.getSmartHome().then(setSmartHome);
  }, [mode]);

  const toggleDevice = async (id) => {
    await api.toggleSmartDevice(id);
    setSmartHome((p) => ({ ...p, devices: p.devices.map((d) => (d.id === id ? { ...d, on: !d.on } : d)) }));
  };

  const toggleAuto = async (id) => {
    await api.toggleAutomation(id);
    setSmartHome((p) => ({ ...p, automations: p.automations.map((a) => (a.id === id ? { ...a, on: !a.on } : a)) }));
  };

  if (view === 'connect-devices') {
    const accounts = [
      { name: 'Amazon Alexa', sub: 'Speakers and linked devices', color: '#3EA6AD', bg: '#E3F4F5' },
      { name: 'Google Home', sub: 'Speakers and linked devices', color: '#2F69C8', bg: '#E6EFFD' },
    ];
    const items = [
      { name: 'Smart light or plug', sub: 'Wi-Fi or Bluetooth', color: '#3EA6AD', bg: '#E3F4F5' },
      { name: 'AC or fan controller', sub: 'Wi-Fi or IR hub', color: '#2F69C8', bg: '#E6EFFD' },
      { name: 'Door or motion sensor', sub: 'Optional', color: '#D4A818', bg: '#FEF6CC' },
    ];
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setView('smarthome')}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Connect Devices</Text>
        </View>

        <Text style={styles.sectionLabel}>Link your accounts</Text>
        <View style={[styles.card, shadow]}>
          {accounts.map((a) => (
            <View style={styles.listRow} key={a.name}>
              <View style={styles.left}>
                <View style={[styles.dotWrap, { backgroundColor: a.bg }]}><View style={[styles.dot, { backgroundColor: a.color }]} /></View>
                <View><Text style={styles.rowTitle}>{a.name}</Text><Text style={styles.rowSub}>{a.sub}</Text></View>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => showToast(`${a.name} connected (demo)`)}>
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Add a device</Text>
        <View style={[styles.card, shadow]}>
          {items.map((it) => (
            <View style={styles.listRow} key={it.name}>
              <View style={styles.left}>
                <View style={[styles.dotWrap, { backgroundColor: it.bg }]}><View style={[styles.dot, { backgroundColor: it.color }]} /></View>
                <View><Text style={styles.rowTitle}>{it.name}</Text><Text style={styles.rowSub}>{it.sub}</Text></View>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => showToast(`${it.name} added (demo)`)}>
                <Text style={styles.addText}>Add</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>No smart devices?</Text>
        <TouchableOpacity style={[styles.card, shadow]} onPress={() => setView('smarthome')}>
          <View style={[styles.listRow, { borderBottomWidth: 0 }]}>
            <View style={styles.left}>
              <View style={[styles.dotWrap, { backgroundColor: '#E3F4F5' }]}><View style={[styles.dot, { backgroundColor: '#3EA6AD' }]} /></View>
              <View><Text style={styles.rowTitle}>Skip for now</Text><Text style={styles.rowSub}>Everything else still works</Text></View>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (view === 'smarthome' && smartHome) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Smart Home</Text>
        </View>

        <Text style={styles.sectionLabel}>Optional</Text>
        <View style={[styles.card, shadow]}>
          <View style={[styles.listRow, { borderBottomWidth: 0 }]}>
            <View><Text style={styles.rowTitle}>Smart home control</Text><Text style={styles.rowSub}>AuraSafe works without it</Text></View>
            <TouchableOpacity style={[styles.toggle, smartHome.enabled ? styles.toggleOn : styles.toggleOff]} onPress={() => setSmartHome((p) => ({ ...p, enabled: !p.enabled }))}>
              <Text style={[styles.toggleText, { color: smartHome.enabled ? '#FFFFFF' : '#6B4E00' }]}>{smartHome.enabled ? 'On' : 'Off'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Devices</Text>
        <View style={[styles.card, shadow]}>
          {smartHome.devices.map((d) => (
            <View style={styles.listRow} key={d.id}>
              <View style={styles.left}>
                <View style={[styles.dotWrap, { backgroundColor: d.color === 'teal' ? '#E3F4F5' : d.color === 'yellow' ? '#FEF6CC' : '#E6EFFD' }]}>
                  <View style={[styles.dot, { backgroundColor: d.color === 'teal' ? '#3EA6AD' : d.color === 'yellow' ? '#EAB308' : '#2F69C8' }]} />
                </View>
                <View><Text style={styles.rowTitle}>{d.name}</Text><Text style={styles.rowSub}>{d.sub}</Text></View>
              </View>
              <TouchableOpacity style={[styles.toggle, d.on ? styles.toggleOn : styles.toggleOff]} onPress={() => toggleDevice(d.id)}>
                <Text style={[styles.toggleText, { color: d.on ? '#FFFFFF' : '#6B4E00' }]}>{d.on ? 'On' : 'Off'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Safety automations</Text>
        <View style={[styles.card, shadow]}>
          {smartHome.automations.map((a) => (
            <View style={styles.listRow} key={a.id}>
              <View><Text style={styles.rowTitle}>{a.name}</Text><Text style={styles.rowSub}>{a.sub}</Text></View>
              <TouchableOpacity style={[styles.toggle, a.on ? styles.toggleOn : styles.toggleOff]} onPress={() => toggleAuto(a.id)}>
                <Text style={[styles.toggleText, { color: a.on ? '#FFFFFF' : '#6B4E00' }]}>{a.on ? 'On' : 'Off'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Setup</Text>
        <TouchableOpacity style={[styles.card, shadow]} onPress={() => setView('connect-devices')}>
          <View style={[styles.listRow, { borderBottomWidth: 0 }]}>
            <View><Text style={styles.rowTitle}>Add a device</Text><Text style={styles.rowSub}>Lights, AC, plugs, speakers</Text></View>
            <View style={styles.addBtn}><Text style={styles.addText}>Add</Text></View>
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Ionicons name="arrow-back" size={18} color={colors.navy} />
        </TouchableOpacity>
        <Text style={styles.title}>My Bracelet</Text>
      </View>

      {device && (
        <>
          <View style={[styles.hero, { backgroundColor: colors.teal }, shadow]}>
            <Text style={styles.heroTitle}>{device.name} • {device.battery}%</Text>
            <Text style={styles.heroSub}>BLE connected • Last sync {device.lastSync} • {device.mcu}</Text>
          </View>

          <View style={[styles.card, shadow]}>
            <Text style={styles.cardTitle}>Sensor status</Text>
            {device.sensors.map((s) => (
              <SensorStatusCard
                key={s.key}
                iconName={s.key === 'ppg' ? 'heart' : s.key === 'temp' ? 'thermometer' : s.key === 'gps' ? 'location' : s.key === 'env' ? 'leaf' : 'walk'}
                colorClass="blue"
                title={s.name}
                subtitle={s.detail}
                badgeText={s.status}
                badgeType="ok"
              />
            ))}
          </View>

          <View style={[styles.card, shadow]}>
            <View style={styles.listRow}>
              <View><Text style={styles.rowTitle}>Disconnect alerts</Text><Text style={styles.rowSub}>Notify if BLE or internet drops</Text></View>
              <TouchableOpacity style={[styles.toggle, disconnectAlert ? styles.toggleOn : styles.toggleOff]} onPress={() => setDisconnectAlert(!disconnectAlert)}>
                <Text style={[styles.toggleText, { color: disconnectAlert ? '#FFFFFF' : '#6B4E00' }]}>{disconnectAlert ? 'On' : 'Off'}</Text>
              </TouchableOpacity>
            </View>
            <SensorStatusCard iconName="finger-print" colorClass="blue" title="Registered device" subtitle={`ID ${device.id}`} />
          </View>

          <TouchableOpacity style={styles.btnPrimary} onPress={() => showToast('Searching for ESP32-C3 bracelet...')}>
            <Text style={styles.btnTextWhite}>Pair a new bracelet</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  backBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', color: colors.navy, marginTop: 6, marginBottom: 6, marginLeft: 2 },
  hero: { borderRadius: radii.hero, padding: 18, marginBottom: 12 },
  heroTitle: { fontSize: 21, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.92)', marginTop: 4 },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.navy, marginTop: 6, marginBottom: 4 },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EDF2F8' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
  dotWrap: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  rowSub: { fontSize: 11.5, color: colors.muted, marginTop: 1 },
  addBtn: { backgroundColor: colors.teal, paddingHorizontal: 16, paddingVertical: 6, borderRadius: radii.pill },
  addText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  toggle: { minWidth: 52, paddingVertical: 6, paddingHorizontal: 14, borderRadius: radii.pill, alignItems: 'center' },
  toggleOn: { backgroundColor: colors.primary },
  toggleOff: { backgroundColor: '#F8EB96' },
  toggleText: { fontSize: 11.5, fontWeight: '700' },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center' },
  btnTextWhite: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
});
