import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Alert,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { XPBar } from '../../components/ui/XPBar';
import { BadgeCard } from '../../components/ui/BadgeCard';
import { useAuthStore } from '../../store/authStore';
import { useProgressStore } from '../../store/progressStore';
import { BADGES } from '../../types/user';
import { supabase } from '../../lib/supabase';
import { PixelButton } from '../../components/ui/PixelButton';
import chapter1 from '../../data/courses/chapter1.json';
import chapter2 from '../../data/courses/chapter2.json';
import chapter3 from '../../data/courses/chapter3.json';

const CHAPTERS = [chapter1, chapter2, chapter3] as any[];
const TOTAL_LESSONS = CHAPTERS.reduce((s: number, c: any) => s + c.lessons.length, 0);

export default function ProfileScreen() {
  const { profile, user, signOut, loadProfile } = useAuthStore();
  const { isCompleted } = useProgressStore();
  const [earnedBadges, setEarnedBadges] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      loadEarnedBadges();
    }
  }, [user]);

  const loadEarnedBadges = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('achievements')
      .select('badge_id')
      .eq('user_id', user.id);
    if (data) {
      setEarnedBadges(new Set(data.map((d: any) => d.badge_id)));
    }
  };

  const completedCount = CHAPTERS.reduce(
    (s: number, ch: any) => s + ch.lessons.filter((l: any) => isCompleted(l.id)).length,
    0
  );

  const level = profile?.level ?? 1;
  const xp = profile?.total_xp ?? 0;

  const handleSignOut = () => {
    Alert.alert('退出登录', '确定要退出吗？', [
      { text: '取消', style: 'cancel' },
      { text: '退出', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>⛏️</Text>
          </View>
          <Text style={styles.username}>{profile?.username ?? '冒险者'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>等级 {level} 编程者</Text>
          </View>
        </View>

        {/* XP Bar */}
        <XPBar xp={xp} level={level} />

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatBox emoji="✅" value={completedCount} label={`共${TOTAL_LESSONS}课`} title="完成课程" />
          <StatBox emoji="⭐" value={xp} label="经验值" title="总 XP" />
          <StatBox emoji="🏅" value={earnedBadges.size} label={`共${BADGES.length}个`} title="成就徽章" />
          <StatBox emoji="🔥" value={level} label="当前等级" title="Lv." />
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏅 成就徽章</Text>
          <View style={styles.badgeList}>
            {BADGES.map((badge) => (
              <BadgeCard
                key={badge.id}
                badge={badge}
                earned={earnedBadges.has(badge.id)}
              />
            ))}
          </View>
        </View>

        {/* Lesson Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 学习进度</Text>
          {CHAPTERS.map((ch: any) => {
            const done = ch.lessons.filter((l: any) => isCompleted(l.id)).length;
            const total = ch.lessons.length;
            const pct = total > 0 ? done / total : 0;
            return (
              <View key={ch.id} style={styles.progressRow}>
                <Text style={styles.progressEmoji}>{ch.icon}</Text>
                <View style={styles.progressInfo}>
                  <Text style={styles.progressTitle}>{ch.title}</Text>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: ch.color }]} />
                  </View>
                </View>
                <Text style={styles.progressCount}>{done}/{total}</Text>
              </View>
            );
          })}
        </View>

        {/* Sign out */}
        <PixelButton
          title="退出登录"
          onPress={handleSignOut}
          variant="danger"
          size="md"
          style={styles.signOutBtn}
        />

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ emoji, value, label, title }: any) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, gap: 16 },
  profileHeader: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  avatarEmoji: { fontSize: 40 },
  username: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  userEmail: { color: Colors.textMuted, fontSize: 13 },
  levelBadge: {
    backgroundColor: Colors.accent + '30',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  levelText: { color: Colors.accent, fontSize: 13, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statBox: {
    width: '47%',
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 2,
  },
  statEmoji: { fontSize: 24 },
  statTitle: { color: Colors.textMuted, fontSize: 11 },
  statValue: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: Colors.textSecondary, fontSize: 11 },
  section: { gap: 12 },
  sectionTitle: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  badgeList: { gap: 10 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  progressEmoji: { fontSize: 24, width: 32 },
  progressInfo: { flex: 1, gap: 6 },
  progressTitle: { color: Colors.text, fontSize: 14, fontWeight: '600' },
  progressBar: { height: 8, backgroundColor: Colors.xpBarBg, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressCount: { color: Colors.textSecondary, fontSize: 13, minWidth: 32, textAlign: 'right' },
  signOutBtn: { marginTop: 8 },
});
