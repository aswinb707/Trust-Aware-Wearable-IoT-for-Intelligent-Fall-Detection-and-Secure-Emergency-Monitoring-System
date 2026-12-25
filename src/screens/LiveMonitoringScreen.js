import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import SensorStatusCard from '../components/SensorStatusCard';

export default function LiveMonitoringScreen({ subView, setSubView, showToast }) {
  const [vitals, setVitals] = useState(null);
  const [range, setRange] = useState('Daily');
  const active = subView || 'live';

  useEffect(() => {
    api.getVitals().then(setVitals);
  }, []);

  if (!vitals) return <View style={styles.loading}><Text style={{ color: colors.muted }}>Loading vitals...</Text></View>;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>
        {active === 'oxypulse' ? 'OxyPulse' : active === 'trends' ? 'Health Trends' : 'Live Vitals'}
      </Text>
      <Text style={styles.sub}>Continuous wellness telemetry from MAX30102 & NTC</Text>

      <View style={styles.pillBar}>
        {[
          { key: 'live', label: 'Live Vitals' },
          { key: 'oxypulse', label: 'OxyPulse' },
          { key: 'trends', label: 'Trends' },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.pillTab, active === t.key && styles.pillTabActive]}
            onPress={() => setSubView(t.key)}
          >
            <Text style={[styles.pillText, active === t.key && styles.pillTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {active === 'live' && (
        <>
          <View style={[styles.hero, { backgroundColor: colors.primary }, shadow]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="heart" size={28} color="#FFFFFF" />
              <Text style={styles.heroVal}>{vitals.heartRate} bpm</Text>
            </View>
            <Text style={styles.heroSub}>Heart rate • normal range 60–100</Text>
          </View>

          <Text style={styles.sectionLabel}>Right now</Text>
          <View style={[styles.card, shadow]}>
            <SensorStatusCard iconName="water" colorClass="teal" title="OxyPulse (SpO₂)" subtitle={`${vitals.spo2}% oxygen saturation`} badgeText="Normal" badgeType="normal" onPress={() => setSubView('oxypulse')} />
            <SensorStatusCard iconName="thermometer" colorClass="blue" title="Skin temperature" subtitle={`${vitals.skinTemp} °C`} badgeText="Normal" badgeType="normal" />
            <SensorStatusCard iconName="warning" colorClass="yellow" title="Abnormal reading" subtitle={vitals.abnormalNote} badgeText="Warning" badgeType="warning" />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setSubView('trends')}>
            <Text style={styles.primaryBtnText}>View health trends</Text>
          </TouchableOpacity>
        </>
      )}

      {active === 'oxypulse' && (
        <>
          <View style={[styles.hero, { backgroundColor: colors.teal }, shadow]}>
            <Text style={styles.heroVal}>{vitals.spo2}% SpO₂</Text>
            <Text style={styles.heroSub}>Oxygen saturation monitoring • updated now</Text>
          </View>

          <View style={styles.grid}>
            <View style={[styles.tile, { backgroundColor: colors.tealTile }]}>
              <Text style={styles.tileVal}>{vitals.spo2Stats.highest}%</Text>
              <Text style={styles.tileLbl}>Highest</Text>
            </View>
            <View style={[styles.tile, { backgroundColor: colors.blueTile }]}>
              <Text style={styles.tileVal}>{vitals.spo2Stats.average}%</Text>
              <Text style={styles.tileLbl}>Average</Text>
            </View>
            <View style={[styles.tile, { backgroundColor: colors.yellowTile }]}>
              <Text style={styles.tileVal}>{vitals.spo2Stats.lowest}%</Text>
              <Text style={styles.tileLbl}>Lowest</Text>
            </View>
          </View>

          <View style={[styles.card, shadow]}>
            <Text style={styles.cardTitle}>Today</Text>
            <View style={styles.chart}>
              {vitals.trends.spo2.map((v, i) => (
                <View key={i} style={[styles.bar, { height: Math.max(20, (v - 88) * 7), backgroundColor: i % 2 === 0 ? colors.teal : colors.primary }]} />
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => setSubView('trends')}>
            <Text style={styles.primaryBtnText}>History & graphs</Text>
          </TouchableOpacity>
        </>
      )}

      {active === 'trends' && (
        <>
          <View style={[styles.pillBar, { backgroundColor: '#FFFFFF' }]}>
            {['Daily', 'Weekly', 'Monthly'].map((r) => (
              <TouchableOpacity key={r} style={[styles.pillTab, range === r && styles.pillTabActive]} onPress={() => setRange(r)}>
                <Text style={[styles.pillText, range === r && styles.pillTextActive]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.card, shadow]}>
            <Text style={styles.cardTitle}>Heart rate (bpm)</Text>
            <View style={styles.chart}>
              {vitals.trends.hr.map((v, i) => (
                <View key={i} style={[styles.bar, { height: Math.min(82, (v - 45) * 2), backgroundColor: colors.primary }]} />
              ))}
            </View>
          </View>

          <View style={[styles.card, shadow]}>
            <Text style={styles.cardTitle}>Past readings</Text>
            {vitals.pastReadings.map((p) => (
              <SensorStatusCard key={p.date} iconName="calendar" colorClass="blue" title={p.date} subtitle={p.summary} />
            ))}
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => showToast(`Exported ${range} Health Report PDF`)}>
            <Ionicons name="download-outline" size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Download report</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 2, marginBottom: 12 },
  pillBar: { flexDirection: 'row', backgroundColor: '#E3EBF5', borderRadius: radii.pill, padding: 4, marginBottom: 12 },
  pillTab: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  pillTabActive: { backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  pillTextActive: { color: '#FFFFFF' },
  hero: { borderRadius: radii.hero, padding: 18, marginBottom: 12 },
  heroVal: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  grid: { flexDirection: 'row', gap: 9, marginBottom: 12 },
  tile: { flex: 1, borderRadius: 14, padding: 12 },
  tileVal: { fontSize: 19, fontWeight: '800', color: colors.navy },
  tileLbl: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  sectionLabel: { fontSize: 12.5, fontWeight: '700', color: colors.navy, marginBottom: 6, marginLeft: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, padding: 14, marginBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.navy, marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 86, gap: 6 },
  bar: { flex: 1, borderRadius: 6, minHeight: 16 },
  primaryBtn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
});
