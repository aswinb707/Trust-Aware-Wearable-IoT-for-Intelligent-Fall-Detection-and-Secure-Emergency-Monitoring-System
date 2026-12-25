import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { colors, radii, shadow } from '../utils/theme';
import DeviceStatusScreen from './DeviceStatusScreen';
import HealthStatusScreen from './HealthStatusScreen';

export default function SettingsScreen({ subView, setSubView, showToast, onLogout }) {
  const [careCircle, setCareCircle] = useState([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Responder');
  const [thresholds, setThresholds] = useState({ hrMin: 60, hrMax: 100, spo2Min: 92, skinTempMax: 37.5, roomTempMax: 40 });
  const [userProfile, setUserProfile] = useState({ name: '', email: '', phone: '' });
  const [elder, setElder] = useState({ name: '', age: '', relation: '', bloodGroup: '', address: '' });
  const [reportRange, setReportRange] = useState('Weekly');
  const active = subView || 'menu';

  useEffect(() => {
    api.getCareCircle().then(setCareCircle);
    api.getThresholds().then(setThresholds);
    api.getUserProfile().then((u) =>
      setUserProfile({
        name: u.name || '',
        email: u.email || '',
        phone: u.phone || '',
      })
    );
    api.getElderProfile().then((e) =>
      setElder({
        name: e.name || '',
        age: e.age ? String(e.age) : '',
        relation: e.relation || '',
        bloodGroup: e.bloodGroup || '',
        address: e.address || '',
      })
    );
  }, [subView]);

  if (active === 'bracelet' || active === 'smarthome' || active === 'connect-devices') {
    return <DeviceStatusScreen mode={active} onBack={() => setSubView('menu')} showToast={showToast} />;
  }
  if (active === 'environment' || active === 'security' || active === 'incidents') {
    return <HealthStatusScreen mode={active} onBack={() => setSubView('menu')} showToast={showToast} />;
  }

  if (active === 'care-circle') {
    const handleAddMember = async () => {
      if (!newMemberName.trim() || !newMemberPhone.trim()) {
        showToast('Enter contact name and phone number');
        return;
      }
      const res = await api.addCareMember({
        name: newMemberName.trim(),
        phone: newMemberPhone.trim(),
        role: newMemberRole,
      });
      setCareCircle(res.careCircle);
      setNewMemberName('');
      setNewMemberPhone('');
      showToast('Contact saved');
    };

    const handleRemoveMember = async (id) => {
      const res = await api.removeCareMember(id);
      setCareCircle(res.careCircle);
      showToast('Contact removed');
    };

    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Care Circle</Text>
        </View>
        <View style={[styles.card, shadow]}>
          {careCircle.length === 0 ? (
            <View style={{ paddingVertical: 14 }}>
              <Text style={styles.rowSub}>No contacts added yet.</Text>
            </View>
          ) : (
            careCircle.map((m, idx) => (
              <View style={[styles.listRow, idx === careCircle.length - 1 && { borderBottomWidth: 0 }]} key={m.id}>
                <View style={styles.left}>
                  <View style={styles.numBox}><Text style={styles.numText}>{idx + 1}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{m.name}</Text>
                    <Text style={styles.rowSub}>{m.phone}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.roleBadge}>{m.role}</Text>
                  {m.id !== 'c1' && (
                    <TouchableOpacity onPress={() => handleRemoveMember(m.id)}>
                      <Ionicons name="trash-outline" size={16} color={colors.danger} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        <View style={[styles.card, shadow, { paddingVertical: 14 }]}>
          <Text style={[styles.rowTitle, { marginBottom: 10 }]}>Add contact</Text>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={newMemberName}
            onChangeText={setNewMemberName}
            placeholder="e.g. Father / Sister / Doctor"
          />
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            value={newMemberPhone}
            onChangeText={setNewMemberPhone}
            placeholder="e.g. +91 98765 43210"
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Role</Text>
          <View style={styles.pillBar}>
            {['Responder', 'Viewer', 'Admin'].map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.pillTab, newMemberRole === r && styles.pillTabActive]}
                onPress={() => setNewMemberRole(r)}
              >
                <Text style={[styles.pillText, newMemberRole === r && styles.pillTextActive]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.btnPrimary} onPress={handleAddMember}>
            <Text style={styles.btnTextWhite}>+ Save contact</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (active === 'elder-profile') {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Elder Profile</Text>
        </View>
        <View style={[styles.card, shadow]}>
          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} value={elder.name} onChangeText={(v) => setElder({ ...elder, name: v })} placeholder="Enter elder's name" />
          <Text style={styles.label}>Age</Text>
          <TextInput style={styles.input} value={elder.age} onChangeText={(v) => setElder({ ...elder, age: v })} keyboardType="number-pad" placeholder="e.g. 68" />
          <Text style={styles.label}>Relation</Text>
          <TextInput style={styles.input} value={elder.relation} onChangeText={(v) => setElder({ ...elder, relation: v })} placeholder="e.g. Daughter / Son" />
          <Text style={styles.label}>Blood group</Text>
          <TextInput style={styles.input} value={elder.bloodGroup} onChangeText={(v) => setElder({ ...elder, bloodGroup: v })} placeholder="e.g. O+" />
          <Text style={styles.label}>Home address</Text>
          <TextInput style={styles.input} value={elder.address} onChangeText={(v) => setElder({ ...elder, address: v })} placeholder="Enter home address" />
        </View>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={async () => {
            await api.saveElderProfile({
              ...elder,
              age: elder.age ? Number(elder.age) : '',
            });
            showToast('Elder profile saved');
          }}
        >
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
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => setSubView('menu')}><Ionicons name="arrow-back" size={18} color={colors.navy} /></TouchableOpacity>
          <Text style={styles.title}>Settings & Privacy</Text>
        </View>
        <View style={[styles.card, shadow, { paddingVertical: 14 }]}>
          <Text style={[styles.rowTitle, { marginBottom: 10 }]}>Your Profile</Text>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={userProfile.name}
            onChangeText={(v) => setUserProfile({ ...userProfile, name: v })}
            placeholder="Your name"
          />
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, { backgroundColor: '#F3F6FA', color: colors.muted }]}
            value={userProfile.email}
            editable={false}
          />
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            value={userProfile.phone}
            onChangeText={(v) => setUserProfile({ ...userProfile, phone: v })}
            placeholder="Your phone number"
            keyboardType="phone-pad"
          />
          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={async () => {
              await api.saveUserProfile({
                name: userProfile.name.trim(),
                phone: userProfile.phone.trim(),
              });
              showToast('Your profile saved');
            }}
          >
            <Text style={styles.btnTextWhite}>Save my profile</Text>
          </TouchableOpacity>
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
        <Row
          icon="person"
          title="Elder profile"
          sub={elder.name ? `${elder.name}${elder.age ? `, ${elder.age}` : ''}` : 'Tap to add details'}
          target="elder-profile"
        />
        <Row
          icon="people"
          title="Care circle & contacts"
          sub={`${careCircle.length} member${careCircle.length === 1 ? '' : 's'}`}
          target="care-circle"
        />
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
