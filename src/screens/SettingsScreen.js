import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import DeviceStatusScreen from './DeviceStatusScreen';
import HealthStatusScreen from './HealthStatusScreen';

export default function SettingsScreen({ subView, setSubView, showToast, onLogout }) {
  const [careCircle, setCareCircle] = useState([]);
  const [thresholds, setThresholds] = useState({ hrMin: 60, hrMax: 100, spo2Min: 92, skinTempMax: 37.5, roomTempMax: 40 });
  const [elder, setElder] = useState({ name: 'Amma', age: '68', bloodGroup: 'O+', address: '123, Anna Nagar, Chennai' });
  const [reportRange, setReportRange] = useState('Weekly');
  const active = subView || 'menu';

  useEffect(() => {
    api.getCareCircle().then(setCareCircle);
    api.getThresholds().then(setThresholds);
  }, []);

  if (active === 'bracelet' || active === 'smarthome' || active === 'connect-devices') {
    return <DeviceStatusScreen mode={active} onBack={() => setSubView('menu')} showToast={showToast} />;
  }
  if (active === 'environment' || active === 'security' || active === 'incidents') {
    return <HealthStatusScreen mode={active} onBack={() => setSubView('menu')} showToast={showToast} />;
  }

  if (active === 'care-circle') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Care Circle</Text>
        </View>
        <View style={[styles.card, shadow]}>
          {careCircle.map((m, idx) => (
            <View style={styles.listRow} key={m.id}>
              <View style={styles.left}>
                <View style={styles.numBox}><Text style={styles.numText}>{idx + 1}</Text></View>
                <View><Text style={styles.rowTitle}>{m.name}</Text><Text style={styles.rowSub}>{m.phone}</Text></View>
              </View>
              <Text style={styles.roleBadge}>{m.role}</Text>
            </View>
          ))}
        </View>
        <TouchableOpacity style={styles.btnPrimary} onPress={() => showToast('Invite link sent (demo)')}>
          <Text style={styles.btnTextWhite}>+ Invite family member</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (active === 'elder-profile') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Elder Profile</Text>
        </View>
        <View style={[styles.card, shadow]}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={elder.name} onChangeText={(v) => setElder({ ...elder, name: v })} />
          <Text style={styles.label}>Blood group</Text>
          <TextInput style={styles.input} value={elder.bloodGroup} onChangeText={(v) => setElder({ ...elder, bloodGroup: v })} />
          <Text style={styles.label}>Home address</Text>
          <TextInput style={styles.input} value={elder.address} onChangeText={(v) => setElder({ ...elder, address: v })} />
        </View>
        <TouchableOpacity style={styles.btnPrimary} onPress={() => { api.saveElderProfile(elder); showToast('Elder profile saved'); }}>
          <Text style={styles.btnTextWhite}>Save profile</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (active === 'reports') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Reports</Text>
        </View>
        <View style={styles.pillBar}>
          {['Daily', 'Weekly', 'Monthly'].map((r) => (
            <TouchableOpacity key={r} style={[styles.pillTab, reportRange === r && styles.pillTabActive]} onPress={() => setReportRange(r)}>
              <Text style={[styles.pillText, reportRange === r && styles.pillTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.btnPrimary} onPress={async () => { const r = await api.generateReport('Summary', reportRange); showToast(`Generated ${r.filename}`); }}>
          <Text style={styles.btnTextWhite}>Generate PDF</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (active === 'privacy') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Settings & Privacy</Text>
        </View>
        <View style={[styles.card, shadow]}>
          <View style={styles.listRow}><View><Text style={styles.rowTitle}>Heart rate</Text><Text style={styles.rowSub}>{thresholds.hrMin}–{thresholds.hrMax} bpm</Text></View></View>
          <View style={styles.listRow}><View><Text style={styles.rowTitle}>OxyPulse</Text><Text style={styles.rowSub}>Below {thresholds.spo2Min}%</Text></View></View>
          <View style={[styles.listRow, { borderBottomWidth: 0 }]}><View><Text style={styles.rowTitle}>Temperature</Text><Text style={styles.rowSub}>Above {thresholds.skinTempMax}°C</Text></View></View>
        </View>
        <TouchableOpacity style={styles.btnDanger} onPress={onLogout}>
          <Text style={styles.btnTextWhite}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const Row = ({ icon, title, sub, target }) => (
    <TouchableOpacity style={styles.listRow} onPress={() => setSubView(target)}>
      <View style={styles.left}>
        <View style={styles.iconBox}><Ionicons name={icon} size={18} color={colors.primary} /></View>
        <View><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowSub}>{sub}</Text></View>
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.muted} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>More</Text>
      <Text style={styles.sectionLabel}>People</Text>
      <View style={[styles.card, shadow]}>
        <Row icon="person" title="Elder profile" sub="Amma, 68" target="elder-profile" />
        <Row icon="people" title="Care circle & contacts" sub="3 members" target="care-circle" />
      </View>
      <Text style={styles.sectionLabel}>Safety</Text>
      <View style={[styles.card, shadow]}>
        <Row icon="watch" title="Bracelet" sub="Connected • 85%" target="bracelet" />
        <Row icon="home" title="Smart home" sub="Lights, AC, Alexa & automations" target="smarthome" />
        <Row icon="leaf" title="Environment" sub="VOC, heat, gas" target="environment" />
        <Row icon="shield-checkmark" title="Security shield" sub="Verified HMAC & hash chain" target="security" />
      </View>
      <Text style={styles.sectionLabel}>App</Text>
      <View style={[styles.card, shadow]}>
        <Row icon="document-text" title="Reports" sub="PDF downloads" target="reports" />
        <Row icon="settings" title="Settings & privacy" sub="Thresholds, sharing" target="privacy" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  backBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', color: colors.navy, marginTop: 10, marginBottom: 6, marginLeft: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 10 },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EDF2F8' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
  iconBox: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#E6EFFD', alignItems: 'center', justifyContent: 'center' },
  numBox: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E6EFFD', alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: colors.navy },
  rowSub: { fontSize: 11.5, color: colors.muted, marginTop: 1 },
  roleBadge: { fontSize: 11, fontWeight: '700', color: colors.primary, backgroundColor: '#E3EDFC', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  label: { fontSize: 12, fontWeight: '700', color: colors.navy, marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, marginBottom: 6 },
  pillBar: { flexDirection: 'row', backgroundColor: '#E3EBF5', borderRadius: radii.pill, padding: 4, marginBottom: 12 },
  pillTab: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  pillTabActive: { backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  pillTextActive: { color: '#FFFFFF' },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  btnDanger: { backgroundColor: colors.danger, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  btnTextWhite: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
});
