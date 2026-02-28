import React, { useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { XPBar } from '../../components/ui/XPBar';
import { useAuthStore } from '../../store/authStore';
import { useProgressStore } from '../../store/progressStore';
import chapter1 from '../../data/courses/chapter1.json';
import chapter2 from '../../data/courses/chapter2.json';
import chapter3 from '../../data/courses/chapter3.json';

const CHAPTERS = [chapter1, chapter2, chapter3] as any[];

export default function HomeScreen() {
  const { profile, user } = useAuthStore();
  const { loadProgress, isCompleted, progress } = useProgressStore();

  useEffect(() => {
    if (user) loadProgress(user.id);
  }, [user]);

  const totalLessons = CHAPTERS.reduce((sum: number, ch: any) => sum + ch.lessons.length, 0);
  const completedLessons = CHAPTERS.reduce(
    (sum: number, ch: any) =>
      sum + ch.lessons.filter((l: any) => isCompleted(l.id)).length,
    0
  );

  const level = profile?.level ?? 1;
  const xp = profile?.total_xp ?? 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>👋 你好，{profile?.username ?? '冒险者'}！</Text>
            <Text style={styles.subGreeting}>今天学什么好呢？</Text>
          </View>
          <Text style={styles.steveEmoji}>⛏️</Text>
        </View>

        {/* XP Bar */}
        <View style={styles.section}>
          <XPBar xp={xp} level={level} />
        </View>

        {/* Progress Stats */}
        <View style={styles.statsRow}>
          <StatCard emoji="📚" value={completedLessons} label="已完成课程" color={Colors.primary} />
          <StatCard emoji="⭐" value={xp} label="总经验值" color={Colors.accent} />
          <StatCard
            emoji="🎯"
            value={`${Math.round((completedLessons / totalLessons) * 100)}%`}
            label="总进度"
            color={Colors.secondary}
          />
        </View>

        {/* Chapter Map */}
        <Text style={styles.sectionTitle}>🗺️ 学习地图</Text>

        {CHAPTERS.map((chapter: any, chIdx: number) => {
          const chCompleted = chapter.lessons.filter((l: any) => isCompleted(l.id)).length;
          const chTotal = chapter.lessons.length;
          const isUnlocked = chIdx === 0 || CHAPTERS[chIdx - 1].lessons.every((l: any) => isCompleted(l.id));
          const progress = chTotal > 0 ? chCompleted / chTotal : 0;

          return (
            <View key={chapter.id} style={[styles.chapterCard, !isUnlocked && styles.locked]}>
              {/* Chapter header */}
              <View style={styles.chapterHeader}>
                <View style={[styles.chapterIcon, { backgroundColor: chapter.color + '30', borderColor: chapter.color }]}>
                  <Text style={styles.chapterIconText}>{isUnlocked ? chapter.icon : '🔒'}</Text>
                </View>
                <View style={styles.chapterInfo}>
                  <Text style={styles.chapterTitle}>{chapter.title}</Text>
                  <Text style={styles.chapterSub}>{chapter.subtitle}</Text>
                  <Text style={styles.chapterProgress}>{chCompleted}/{chTotal} 课 · {chapter.totalXP} XP</Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: chapter.color }]} />
              </View>

              {/* Lessons */}
              {isUnlocked && (
                <View style={styles.lessonList}>
                  {chapter.lessons.map((lesson: any, lIdx: number) => {
                    const done = isCompleted(lesson.id);
                    const unlocked = lIdx === 0 || isCompleted(chapter.lessons[lIdx - 1].id);
                    return (
                      <TouchableOpacity
                        key={lesson.id}
                        style={[styles.lessonRow, !unlocked && styles.lessonLocked]}
                        onPress={() => unlocked && router.push(`/lesson/${lesson.id}`)}
                        disabled={!unlocked}
                      >
                        <View style={[styles.lessonDot, { backgroundColor: done ? Colors.success : unlocked ? chapter.color : Colors.textMuted }]}>
                          <Text style={styles.lessonDotText}>{done ? '✓' : String(lIdx + 1)}</Text>
                        </View>
                        <View style={styles.lessonInfo}>
                          <Text style={[styles.lessonTitle, !unlocked && styles.mutedText]}>{lesson.title}</Text>
                          <Text style={styles.lessonMeta}>
                            ⏱ {lesson.estimatedMinutes}分钟 · +{lesson.xpReward} XP
                          </Text>
                        </View>
                        {done && <Text style={styles.doneCheck}>✅</Text>}
                        {!done && unlocked && <Text style={styles.arrow}>›</Text>}
                        {!unlocked && <Text style={styles.lockIcon}>🔒</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>⚡ 快速开始</Text>
        <View style={styles.quickActions}>
          <QuickAction emoji="🤖" title="AI 实验室" sub="用自然语言造应用" onPress={() => router.push('/(tabs)/ai-lab')} />
          <QuickAction emoji="🎮" title="自由编程" sub="随意写代码" onPress={() => router.push('/playground')} />
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ emoji, value, label, color }: any) {
  return (
    <View style={[styles.statCard, { borderColor: color }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ emoji, title, sub, onPress }: any) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <Text style={styles.qaEmoji}>{emoji}</Text>
      <Text style={styles.qaTitle}>{title}</Text>
      <Text style={styles.qaSub}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, gap: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  greeting: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  subGreeting: { color: Colors.textSecondary, fontSize: 14, marginTop: 2 },
  steveEmoji: { fontSize: 40 },
  section: {},
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
  },
  statEmoji: { fontSize: 20 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 10, textAlign: 'center' },
  sectionTitle: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  chapterCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
  },
  locked: { opacity: 0.6 },
  chapterHeader: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  chapterIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  chapterIconText: { fontSize: 26 },
  chapterInfo: { flex: 1 },
  chapterTitle: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  chapterSub: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
  chapterProgress: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },
  progressBar: {
    height: 6,
    backgroundColor: Colors.xpBarBg,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  lessonList: { gap: 8 },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  lessonLocked: { opacity: 0.5 },
  lessonDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonDotText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  lessonInfo: { flex: 1 },
  lessonTitle: { color: Colors.text, fontSize: 14, fontWeight: '600' },
  lessonMeta: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  mutedText: { color: Colors.textMuted },
  doneCheck: { fontSize: 16 },
  arrow: { color: Colors.textSecondary, fontSize: 20, fontWeight: '300' },
  lockIcon: { fontSize: 14 },
  quickActions: { flexDirection: 'row', gap: 12 },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 4,
  },
  qaEmoji: { fontSize: 32 },
  qaTitle: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  qaSub: { color: Colors.textMuted, fontSize: 11, textAlign: 'center' },
});
