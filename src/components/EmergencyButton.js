import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '../utils/theme';

export default function EmergencyButton({ onPress, label = 'SOS Emergency' }) {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.btn} onPress={onPress}>
      <Ionicons name="warning" size={16} color="#FFFFFF" />
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.danger,
    borderRadius: radii.btn,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
