import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';
import DashboardScreen from '../screens/DashboardScreen';
import LiveMonitoringScreen from '../screens/LiveMonitoringScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import LocationScreen from '../screens/LocationScreen';
import SettingsScreen from '../screens/SettingsScreen';

export default function AppNavigator({ tab, subView, navigate, setSubView, showToast, onLogout }) {
  const renderScreen = () => {
    switch (tab) {
      case 'home':
        return <DashboardScreen navigate={navigate} showToast={showToast} />;
      case 'vitals':
        return <LiveMonitoringScreen subView={subView} setSubView={setSubView} showToast={showToast} />;
      case 'alerts':
        return <EmergencyScreen subView={subView} setSubView={setSubView} navigate={navigate} showToast={showToast} />;
      case 'locate':
        return <LocationScreen showToast={showToast} />;
      case 'more':
        return <SettingsScreen subView={subView} setSubView={setSubView} showToast={showToast} onLogout={onLogout} />;
      default:
        return <DashboardScreen navigate={navigate} showToast={showToast} />;
    }
  };

  const navItems = [
    { key: 'home', label: 'Home', icon: 'home', iconOutline: 'home-outline' },
    { key: 'vitals', label: 'Vitals', icon: 'heart', iconOutline: 'heart-outline' },
    { key: 'alerts', label: 'Alerts', icon: 'notifications', iconOutline: 'notifications-outline', badge: true },
    { key: 'locate', label: 'Locate', icon: 'location', iconOutline: 'location-outline' },
    { key: 'more', label: 'More', icon: 'menu', iconOutline: 'menu-outline' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.body}>{renderScreen()}</View>
      <View style={styles.bottomNav}>
        {navItems.map((item) => {
          const active = tab === item.key;
          return (
            <TouchableOpacity key={item.key} style={styles.navItem} onPress={() => navigate(item.key, null)}>
              <View>
                <Ionicons
                  name={active ? item.icon : item.iconOutline}
                  size={22}
                  color={active ? colors.primary : colors.muted}
                />
                {item.badge && <View style={styles.badge} />}
              </View>
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1 },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 8,
    paddingBottom: 10,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navLabel: { fontSize: 10.5, fontWeight: '600', color: colors.muted },
  navLabelActive: { color: colors.primary, fontWeight: '700' },
  badge: {
    position: 'absolute',
    top: -1,
    right: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});
