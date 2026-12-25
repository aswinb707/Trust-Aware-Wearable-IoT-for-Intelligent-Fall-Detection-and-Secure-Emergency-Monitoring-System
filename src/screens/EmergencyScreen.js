import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import SensorStatusCard from '../components/SensorStatusCard';

export default function EmergencyScreen({ subView, setSubView, navigate, showToast }) {
  const [alerts, setAlerts] = useState([]);
  const [fallHistory, setFallHistory] = useState([]);
  const [filter, setFilter] = useState('All');
  const [countdown, setCountdown] = useState(45);
  const [feedbackType, setFeedbackType] = useState('False alarm');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [elderName, setElderName] = useState('Elder');
  const [caregiverName, setCaregiverName] = useState('Caregiver');

  const active = subView || 'list';

  useEffect(() => {
    api.getAlerts().then((res) => {
      setAlerts(res.alerts);
      setFallHistory(res.fallHistory);
    });
    api.getElderProfile().then((e) => {
      if (e?.name) setElderName(e.name);
    });
    api.getUserProfile().then((u) => {
      if (u?.name) setCaregiverName(u.name);
    });
  }, [active]);

  useEffect(() => {
    if (active !== 'emergency') return;
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [active]);

  const filtered = filter === 'All' ? alerts : alerts.filter((a) => a.severity === filter);

  if (active === 'emergency') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('list')}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Emergency Alert</Text>
        </View>

        <View style={[styles.hero, { backgroundColor: colors.danger }, shadow]}>
          <View style={styles.between}>
            <Text style={styles.heroTitle}>Fall detected</Text>
            <View style={styles.critPill}><Text style={styles.critText}>Critical</Text></View>
          </View>
          <Text style={styles.heroSub}>{elderName} • 10:24 AM • Home • HMAC verified</Text>
        </View>

        <View style={[styles.card, shadow]}>
          <Text style={styles.cardTitle}>Status</Text>
          <SensorStatusCard iconName="checkmark-circle" colorClass="green" title={`Alert sent to ${caregiverName}`} subtitle="10:24 AM • Push + SMS" />
          <SensorStatusCard iconName="time" colorClass="yellow" title={`Escalates to secondary contact in 00:${String(countdown).padStart(2, '0')}`} subtitle="Secondary caretaker" />
          <SensorStatusCard iconName="close-circle" colorClass="red" title="Bracelet cancel button" subtitle="Not pressed during cancel window" />
        </View>

        <TouchableOpacity style={styles.btnPrimary} onPress={async () => { if (alerts[0]) await api.acknowledgeAlert(alerts[0].id); showToast('Alert acknowledged & logged'); setSubView('list'); }}>
          <Text style={styles.btnTextWhite}>Acknowledge alert</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnWarning} onPress={() => showToast(`Calling ${elderName}...`)}>
          <Text style={styles.btnTextDark}>Call {elderName}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDanger} onPress={() => showToast('Calling emergency contacts...')}>
          <Text style={styles.btnTextWhite}>Call emergency contacts</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnOutline} onPress={() => navigate('locate')}>
          <Text style={styles.btnTextNavy}>Navigate</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnOutline} onPress={() => setSubView('feedback')}>
          <Text style={styles.btnTextNavy}>Mark as false alarm</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (active === 'falls') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('list')}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Fall History</Text>
        </View>
        <View style={[styles.card, shadow]}>
          <Text style={styles.cardTitle}>Incidents</Text>
          {fallHistory.map((f) => (
            <SensorStatusCard
              key={f.id}
              iconName={f.status === 'Open' ? 'warning' : 'checkmark-circle'}
              colorClass={f.status === 'Open' ? 'red' : 'green'}
              title={f.date}
              subtitle={f.note}
              badgeText={f.status}
              badgeType={f.status === 'Open' ? 'critical' : 'normal'}
            />
          ))}
        </View>
        <TouchableOpacity style={styles.btnWarning} onPress={() => showToast('Fall incident report PDF generated')}>
          <Text style={styles.btnTextDark}>Fall incident report</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (active === 'feedback') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('emergency')}>
            <Ionicons name="arrow-back" size={18} color={colors.navy} />
          </TouchableOpacity>
          <Text style={styles.title}>Feedback</Text>
        </View>
        <View style={styles.pillBar}>
          {['False alarm', 'Real incident'].map((t) => (
            <TouchableOpacity key={t} style={[styles.pillTab, feedbackType === t && styles.pillTabActive]} onPress={() => setFeedbackType(t)}>
              <Text style={[styles.pillText, feedbackType === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={[styles.card, shadow]}>
          <Text style={styles.label}>What happened?</Text>
          <TextInput style={styles.input} value={feedbackNote} onChangeText={setFeedbackNote} multiline />
        </View>
        <TouchableOpacity style={styles.btnPrimary} onPress={async () => { await api.submitFeedback({ type: feedbackType, note: feedbackNote }); showToast('Feedback submitted'); setSubView('list'); }}>
          <Text style={styles.btnTextWhite}>Submit and resolve</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Alerts</Text>
      <View style={[styles.pillBar, { marginTop: 12 }]}>
        {['All', 'Critical', 'Warning', 'Normal'].map((f) => (
          <TouchableOpacity key={f} style={[styles.pillTab, filter === f && styles.pillTabActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.pillText, filter === f && styles.pillTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, shadow]}>
        {filtered.map((a) => (
          <SensorStatusCard
            key={a.id}
            iconName={a.severity === 'Critical' ? 'warning' : a.title.includes('gas') ? 'flame' : 'heart'}
            colorClass={a.severity === 'Critical' ? 'red' : a.severity === 'Warning' ? 'yellow' : 'green'}
            title={a.title}
            subtitle={a.time}
            badgeText={a.severity}
            badgeType={a.severity.toLowerCase()}
            onPress={() => (a.severity === 'Critical' ? setSubView('emergency') : showToast(a.detail))}
          />
        ))}
      </View>

      <TouchableOpacity style={styles.btnOutline} onPress={() => setSubView('falls')}>
        <Text style={styles.btnTextNavy}>Fall history</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.btnOutline} onPress={() => navigate('more', 'notifications')}>
        <Text style={styles.btnTextNavy}>Notification history</Text>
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
  pillBar: { flexDirection: 'row', backgroundColor: '#E3EBF5', borderRadius: radii.pill, padding: 4, marginBottom: 12 },
  pillTab: { flex: 1, paddingVertical: 8, borderRadius: radii.pill, alignItems: 'center' },
  pillTabActive: { backgroundColor: colors.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  pillTextActive: { color: '#FFFFFF' },
  hero: { borderRadius: radii.hero, padding: 18, marginBottom: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroTitle: { fontSize: 21, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.92)', marginTop: 4 },
  critPill: { backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.pill },
  critText: { color: '#B91C1C', fontSize: 11, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, padding: 14, marginBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  label: { fontSize: 12, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10, minHeight: 72, textAlignVertical: 'top' },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  btnWarning: { backgroundColor: '#F5D84C', borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  btnDanger: { backgroundColor: colors.danger, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center', marginBottom: 8 },
  btnOutline: { backgroundColor: '#FFFFFF', borderRadius: radii.btn, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, alignItems: 'center', marginBottom: 8 },
  btnTextWhite: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  btnTextDark: { color: '#422E00', fontSize: 13.5, fontWeight: '700' },
  btnTextNavy: { color: colors.navy, fontSize: 13.5, fontWeight: '700' },
});
