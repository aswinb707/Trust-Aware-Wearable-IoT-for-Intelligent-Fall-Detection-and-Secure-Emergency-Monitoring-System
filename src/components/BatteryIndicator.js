import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';

export default function BatteryIndicator({ level = 85 }) {
  const color = level < 20 ? colors.danger : level < 40 ? '#D97706' : colors.success;
  return (
    <View style={styles.wrap}>
      <Ionicons name="battery-charging" size={16} color={color} />
      <Text style={[styles.text, { color }]}>{level}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
