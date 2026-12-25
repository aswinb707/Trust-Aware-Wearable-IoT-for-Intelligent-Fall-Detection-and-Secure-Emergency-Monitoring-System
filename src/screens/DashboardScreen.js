import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import SafetyStatusCard from '../components/SafetyStatusCard';
import EmergencyButton from '../components/EmergencyButton';
import SensorStatusCard from '../components/SensorStatusCard';

export default function DashboardScreen({ navigate, showToast }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getDashboard().then(setData);
  }, []);

  if (!data) {
    return (
      <View style={styles.loading}>
        <Text style={{ color: colors.muted }}>Loading AuraSafe dashboard...</Text>
      </View>
    );
  }

  const handleSOS = async () => {
    await api.triggerSOS();
    showToast('Encrypted SOS packet sent to Care Circle');
    navigate('alerts', 'emergency');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Hello, {data.user.name}</Text>
          <Text style={styles.sub}>Protecting {data.elder.name} • BLE gateway</Text>
        </View>
      </View>

      <SafetyStatusCard
        name={data.elder.name}
        statusText="is safe"
        subText={`${data.elder.lastLocation} • Synced ${data.elder.lastSync} • Online`}
        onPress={() => navigate('vitals', 'live')}
      />

      <View style={styles.vitalsGrid}>
        <TouchableOpacity style={[styles.vitalTile, { backgroundColor: colors.blueTile }]} onPress={() => navigate('vitals', 'live')}>
          <Text style={styles.vitalVal}>{data.vitals.heartRate}</Text>
          <Text style={styles.vitalLbl}>Heart bpm</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.vitalTile, { backgroundColor: colors.tealTile }]} onPress={() => navigate('vitals', 'oxypulse')}>
          <Text style={styles.vitalVal}>{data.vitals.spo2}%</Text>
          <Text style={styles.vitalLbl}>OxyPulse</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.vitalTile, { backgroundColor: colors.yellowTile }]} onPress={() => navigate('vitals', 'trends')}>
          <Text style={styles.vitalVal}>{data.vitals.skinTemp}°</Text>
          <Text style={styles.vitalLbl}>Skin °C</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.callBtn} onPress={() => showToast(`Calling ${data.elder.name}...`)}>
          <Ionicons name="call" size={16} color="#FFFFFF" />
          <Text style={styles.callText}>Call {data.elder.name}</Text>
        </TouchableOpacity>
        <EmergencyButton onPress={handleSOS} />
      </View>

      <Text style={styles.sectionLabel}>Bracelet</Text>
      <View style={[styles.card, shadow]}>
        <SensorStatusCard
          iconName="watch"
          colorClass="blue"
          title="Connected via BLE"
          subtitle={`Battery ${data.device.battery}% • Sensors OK • ${data.device.id}`}
          badgeText="Normal"
          badgeType="normal"
          onPress={() => navigate('more', 'bracelet')}
        />
      </View>

      <Text style={styles.sectionLabel}>Needs attention</Text>
      <View style={[styles.card, shadow]}>
        <SensorStatusCard
          iconName="flame"
          colorClass="yellow"
          title="Gas level rising"
          subtitle="Kitchen • 10:12 AM • VOC 320 ppb"
          badgeText="Warning"
          badgeType="warning"
          onPress={() => navigate('more', 'environment')}
        />
        <SensorStatusCard
          iconName="shield-checkmark"
          colorClass="green"
          title="Data verified"
          subtitle="HMAC and hash chain intact"
          badgeText="Secure"
          badgeType="secure"
          onPress={() => navigate('more', 'security')}
        />
      </View>

      <TouchableOpacity style={[styles.card, shadow, styles.smartRow]} onPress={() => navigate('more', 'smarthome')}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>Smart Home Automations</Text>
          <Text style={styles.rowSub}>Lights, AC, Alexa voice reminders & safety rules</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  vitalsGrid: { flexDirection: 'row', gap: 9, marginBottom: 12 },
  vitalTile: { flex: 1, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: 'rgba(20,50,92,0.06)' },
  vitalVal: { fontSize: 20, fontWeight: '800', color: colors.navy },
  vitalLbl: { fontSize: 11, fontWeight: '600', color: colors.muted, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  callBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 12,
  },
  callText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', color: colors.navy, marginTop: 6, marginBottom: 6, marginLeft: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 12 },
  smartRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  rowSub: { fontSize: 11.5, color: colors.muted, marginTop: 2 },
});
