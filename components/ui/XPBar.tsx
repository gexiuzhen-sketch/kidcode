import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/Colors';

interface XPBarProps {
  xp: number;
  level: number;
  compact?: boolean;
}

function xpForNextLevel(level: number): number {
  return level * level * 50;
}

function xpForCurrentLevel(level: number): number {
  return (level - 1) * (level - 1) * 50;
}

export function XPBar({ xp, level, compact = false }: XPBarProps) {
  const currentLevelXP = xpForCurrentLevel(level);
  const nextLevelXP = xpForNextLevel(level);
  const progress = (xp - currentLevelXP) / (nextLevelXP - currentLevelXP);
  const percentage = Math.min(Math.max(progress, 0), 1) * 100;

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.compactLevel}>Lv.{level}</Text>
        <View style={styles.barContainer}>
          <View style={[styles.barFill, { width: `${percentage}%` }]} />
        </View>
        <Text style={styles.compactXP}>{xp} XP</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.levelText}>⭐ 等级 {level}</Text>
        <Text style={styles.xpText}>{xp} / {nextLevelXP} XP</Text>
      </View>
      <View style={styles.barContainer}>
        <View style={[styles.barFill, { width: `${percentage}%` }]} />
      </View>
      <Text style={styles.nextLevel}>距离下一级还差 {nextLevelXP - xp} XP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  levelText: {
    color: Colors.accent,
    fontWeight: '700',
    fontSize: 15,
  },
  xpText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  barContainer: {
    height: 12,
    backgroundColor: Colors.xpBarBg,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.xpBar,
    borderRadius: 6,
  },
  nextLevel: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'right',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactLevel: {
    color: Colors.accent,
    fontWeight: '700',
    fontSize: 12,
  },
  compactXP: {
    color: Colors.textSecondary,
    fontSize: 11,
  },
});
