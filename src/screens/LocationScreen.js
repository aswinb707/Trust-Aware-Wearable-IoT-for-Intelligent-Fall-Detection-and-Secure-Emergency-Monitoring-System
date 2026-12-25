import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import LocationTracker from '../components/LocationTracker';
import SensorStatusCard from '../components/SensorStatusCard';

export default function LocationScreen({ showToast }) {
  const [loc, setLoc] = useState(null);
  const [elderName, setElderName] = useState('Elder');
  const [showHistory, setShowHistory] = useState(false);
  const [range, setRange] = useState('Today');

  useEffect(() => {
    api.getLocation().then(setLoc);
    api.getElderProfile().then((e) => {
      if (e?.name) setElderName(e.name);
    });
  }, []);

  if (!loc) return <View style={styles.loading}><Text style={{ color: colors.muted }}>Loading GPS gateway...</Text></View>;

  if (showHistory) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setShowHistory(false)}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Location History</Text>
        </View>
        <View style={styles.pillBar}>
          {['Today', 'Week', 'Month'].map((r) => (
            <TouchableOpacity key={r} style={[styles.pillTab, range === r && styles.pillTabActive]} onPress={() => setRange(r)}>
              <Text style={[styles.pillText, range === r && styles.pillTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <LocationTracker area="Route today" zone={loc.zone} lat={loc.lat} lng={loc.lng} />
        <View style={[styles.card, shadow]}>
          <Text style={styles.cardTitle}>Timeline</Text>
          {loc.history.map((h, i) => (
            <SensorStatusCard key={i} iconName={h.icon === 'park' ? 'leaf' : 'home'} colorClass={h.icon === 'park' ? 'teal' : 'blue'} title={h.place} subtitle={h.time} />
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { marginBottom: 12 }]}>Live Location</Text>
      <LocationTracker area={`${elderName} • ${loc.area}`} zone={loc.zone} lat={loc.lat} lng={loc.lng} />
      <View style={[styles.card, shadow]}>
        <SensorStatusCard iconName="navigate" colorClass="blue" title={`${loc.lat.toFixed(4)}° N, ${loc.lng.toFixed(4)}° E`} subtitle="Latitude, longitude (Phone GPS)" />
        <SensorStatusCard iconName="time" colorClass="teal" title={`Last known: ${loc.lastKnown}`} subtitle={loc.timestamp} />
      </View>
      <TouchableOpacity style={styles.btnPrimary} onPress={() => showToast('Opening turn-by-turn navigation...')}>
        <Text style={styles.btnTextWhite}>Navigate to {elderName}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btnWarning} onPress={() => showToast(`Calling ${elderName}...`)}>
        <Text style={styles.btnTextDark}>Call {elderName}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btnOutline} onPress={() => setShowHistory(true)}>
        <Text style={styles.btnTextNavy}>Location history</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  backBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  pillBar: { flexDirection: 'row', backgroundColor: '#E3EBF5', borderRadius: radii.pill, padding: 4, marginBottom: 12 },
  pillTab: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  pillTabActive: { backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  pillTextActive: { color: '#FFFFFF' },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, padding: 14, marginBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  btnWarning: { backgroundColor: '#F5D84C', borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  btnOutline: { backgroundColor: '#FFFFFF', borderRadius: radii.btn, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, alignItems: 'center' },
  btnTextWhite: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  btnTextDark: { color: '#422E00', fontSize: 13.5, fontWeight: '700' },
  btnTextNavy: { color: colors.navy, fontSize: 13.5, fontWeight: '700' },
});
