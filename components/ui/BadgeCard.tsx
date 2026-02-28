import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Badge } from '../../types/user';
import { Colors } from '../../constants/Colors';

interface BadgeCardProps {
  badge: Badge;
  earned?: boolean;
  earnedAt?: string;
}

export function BadgeCard({ badge, earned = false, earnedAt }: BadgeCardProps) {
  return (
    <View style={[styles.container, !earned && styles.locked]}>
      <Text style={[styles.icon, !earned && styles.lockedIcon]}>{earned ? badge.icon : '🔒'}</Text>
      <View style={styles.info}>
        <Text style={[styles.title, !earned && styles.lockedText]}>{badge.title}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {badge.description}
        </Text>
        {earned && earnedAt && (
          <Text style={styles.date}>
            {new Date(earnedAt).toLocaleDateString('zh-CN')} 获得
          </Text>
        )}
      </View>
      {earned && (
        <View style={styles.earnedBadge}>
          <Text style={styles.earnedText}>✓</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.accent,
    gap: 12,
  },
  locked: {
    borderColor: Colors.cardBorder,
    opacity: 0.6,
  },
  icon: {
    fontSize: 32,
  },
  lockedIcon: {
    opacity: 0.5,
  },
  info: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 2,
  },
  lockedText: {
    color: Colors.textMuted,
  },
  description: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  date: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  earnedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  earnedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
});
