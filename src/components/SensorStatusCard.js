import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '../utils/theme';

const ICON_BG = {
  blue: '#E6EFFD',
  teal: '#E3F4F5',
  yellow: '#FEF6CC',
  red: '#FDEAEA',
  green: '#E7F7ED',
};

const ICON_FG = {
  blue: '#2F69C8',
  teal: '#1D838A',
  yellow: '#A16207',
  red: '#C81E1E',
  green: '#15803D',
};

const BADGE_STYLE = {
  normal: { bg: colors.successBg, fg: '#15803D' },
  ok: { bg: colors.successBg, fg: '#15803D' },
  secure: { bg: colors.successBg, fg: '#15803D' },
  clear: { bg: colors.successBg, fg: '#15803D' },
  warning: { bg: colors.warningBg, fg: colors.warningText },
  critical: { bg: colors.dangerBg, fg: '#B91C1C' },
  high: { bg: colors.dangerBg, fg: '#B91C1C' },
  info: { bg: colors.infoBg, fg: colors.infoText },
};

export default function SensorStatusCard({
  iconName = 'pulse',
  title,
  subtitle,
  badgeText,
  badgeType = 'ok',
  colorClass = 'blue',
  onPress,
}) {
  const badge = BADGE_STYLE[badgeType] || BADGE_STYLE.info;
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.75 : 1}
    >
      <View style={styles.left}>
        <View style={[styles.iconBox, { backgroundColor: ICON_BG[colorClass] || ICON_BG.blue }]}>
          <Ionicons name={iconName} size={18} color={ICON_FG[colorClass] || ICON_FG.blue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.sub} numberOfLines={2}>{subtitle}</Text> : null}
        </View>
      </View>
      {badgeText ? (
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.fg }]}>{badgeText}</Text>
        </View>
      ) : null}
    </Container>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F8',
    gap: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 11,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
  },
  sub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
