import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import SensorStatusCard from '../components/SensorStatusCard';

export default function HealthStatusScreen({ mode = 'environment', onBack, showToast }) {
  const [vitals, setVitals] = useState(null);
  const [security, setSecurity] = useState(null);
  const [view, setView] = useState(mode);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    setView(mode);
    api.getVitals().then(setVitals);
    api.getSecurity().then(setSecurity);
  }, [mode]);

  if (view === 'environment' && vitals) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Home Environment</Text>
        </View>
        <View style={[styles.hero, { backgroundColor: colors.primary }, shadow]}>
          <Text style={styles.heroTitle}>Kitchen needs a check</Text>
          <Text style={styles.heroSub}>VOC and temperature sensing (BME680)</Text>
        </View>
        <View style={styles.grid}>
          <View style={[styles.tile, { backgroundColor: colors.tealTile }]}><Text style={styles.tileVal}>{vitals.voc}</Text><Text style={styles.tileLbl}>VOC ppb</Text></View>
          <View style={[styles.tile, { backgroundColor: colors.blueTile }]}><Text style={styles.tileVal}>{vitals.roomTemp}°</Text><Text style={styles.tileLbl}>Room °C</Text></View>
          <View style={[styles.tile, { backgroundColor: colors.yellowTile }]}><Text style={styles.tileVal}>{vitals.gasStatus}</Text><Text style={styles.tileLbl}>Gas/Fire</Text></View>
        </View>
        <View style={[styles.card, shadow]}>
          <Text style={styles.cardTitle}>Hazards</Text>
          <SensorStatusCard iconName="flame" colorClass="yellow" title="High temperature" subtitle="Above 40°C limit" badgeText="Warning" badgeType="warning" />
          <SensorStatusCard iconName="cloud" colorClass="blue" title="Fire / gas notification" subtitle="Where supported by sensors" badgeText="On" badgeType="info" />
        </View>
        <TouchableOpacity style={styles.btnWarning} onPress={() => showToast('Environmental report PDF generated')}>
          <Text style={styles.btnTextDark}>Environmental report</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (view === 'incidents' && security) {
    const list = filter === 'All' ? security.incidents : security.incidents.filter((i) => i.severity === filter);
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setView('security')}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Security Incidents</Text>
        </View>
        <View style={styles.pillBar}>
          {['All', 'High', 'Medium', 'Low'].map((f) => (
            <TouchableOpacity key={f} style={[styles.pillTab, filter === f && styles.pillTabActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.pillText, filter === f && styles.pillTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.card, shadow]}>
          {list.map((inc) => (
            <SensorStatusCard
              key={inc.id}
              iconName={inc.severity === 'High' ? 'refresh' : inc.severity === 'Medium' ? 'lock-closed' : 'construct'}
              colorClass={inc.severity === 'High' ? 'red' : inc.severity === 'Medium' ? 'yellow' : 'green'}
              title={inc.title}
              subtitle={inc.sub}
              badgeText={inc.severity}
              badgeType={inc.severity === 'High' ? 'critical' : inc.severity === 'Medium' ? 'warning' : 'normal'}
            />
          ))}
        </View>
        <TouchableOpacity style={styles.btnWarning} onPress={() => showToast('Cybersecurity report PDF generated')}>
          <Text style={styles.btnTextDark}>Cybersecurity report</Text>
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
        <Text style={styles.title}>Security Shield</Text>
      </View>
      <View style={[styles.hero, { backgroundColor: colors.navy }, shadow]}>
        <Text style={styles.heroTitle}>Protected</Text>
        <Text style={styles.heroSub}>End-to-end verified (AES + HMAC-SHA-256)</Text>
      </View>
      <View style={[styles.card, shadow]}>
        <Text style={styles.cardTitle}>Detections</Text>
        {(security?.detections || []).map((d) => (
          <SensorStatusCard
            key={d.id}
            iconName={d.title.includes('Replay') ? 'refresh' : d.title.includes('Suspicious') ? 'eye' : d.title.includes('Auth') ? 'lock-closed' : 'construct'}
            colorClass={d.level === 'Critical' ? 'red' : d.level === 'Warning' ? 'yellow' : 'green'}
            title={d.title}
            subtitle={d.sub}
            badgeText={d.level}
            badgeType={d.level.toLowerCase()}
          />
        ))}
      </View>
      <TouchableOpacity style={styles.btnPrimary} onPress={() => setView('incidents')}>
        <Text style={styles.btnTextWhite}>Incident history</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 26 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  backBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  hero: { borderRadius: radii.hero, padding: 18, marginBottom: 12 },
  heroTitle: { fontSize: 21, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  grid: { flexDirection: 'row', gap: 9, marginBottom: 12 },
  tile: { flex: 1, borderRadius: 14, padding: 12 },
  tileVal: { fontSize: 18, fontWeight: '800', color: colors.navy },
  tileLbl: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, padding: 14, marginBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  pillBar: { flexDirection: 'row', backgroundColor: '#E3EBF5', borderRadius: radii.pill, padding: 4, marginBottom: 12 },
  pillTab: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  pillTabActive: { backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  pillTextActive: { color: '#FFFFFF' },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center' },
  btnWarning: { backgroundColor: '#F5D84C', borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center' },
  btnTextWhite: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  btnTextDark: { color: '#422E00', fontSize: 13.5, fontWeight: '700' },
});
