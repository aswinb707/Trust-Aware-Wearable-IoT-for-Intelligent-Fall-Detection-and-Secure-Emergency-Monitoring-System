import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '../utils/theme';

export default function LocationTracker({
  area = 'Anna Nagar',
  zone = 'Safe zone',
  lat = 13.085,
  lng = 80.2101,
}) {
  return (
    <View style={styles.mapBox}>
      <View style={styles.ringOuter} />
      <View style={styles.ringInner} />

      <View style={styles.topPill}>
        <Ionicons name="location" size={12} color="#FFFFFF" />
        <Text style={styles.topPillText}>{area} • {zone}</Text>
      </View>

      <View style={styles.pinWrap}>
        <View style={styles.pin}>
          <Ionicons name="navigate" size={18} color="#FFFFFF" />
        </View>
        <View style={styles.coordPill}>
          <Text style={styles.coordText}>
            {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapBox: {
    height: 190,
    borderRadius: 16,
    backgroundColor: '#DCECF2',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 12,
  },
  ringOuter: {
    position: 'absolute',
    width: 146,
    height: 146,
    borderRadius: 73,
    backgroundColor: 'rgba(62, 166, 173, 0.14)',
  },
  ringInner: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(62, 166, 173, 0.24)',
  },
  topPill: {
    position: 'absolute',
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  topPillText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  pinWrap: {
    alignItems: 'center',
    gap: 6,
  },
  pin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coordPill: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  coordText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
  },
});
