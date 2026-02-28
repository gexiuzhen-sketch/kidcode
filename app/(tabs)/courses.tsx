import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useProgressStore } from '../../store/progressStore';
import chapter1 from '../../data/courses/chapter1.json';
import chapter2 from '../../data/courses/chapter2.json';
import chapter3 from '../../data/courses/chapter3.json';

const CHAPTERS = [chapter1, chapter2, chapter3] as any[];

export default function CoursesScreen() {
  const { isCompleted } = useProgressStore();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>📚 所有课程</Text>
        <Text style={styles.pageSubtitle}>从基础到 AI，循序渐进掌握编程</Text>

        {CHAPTERS.map((chapter: any, chIdx: number) => {
          const chCompleted = chapter.lessons.filter((l: any) => isCompleted(l.id)).length;
          const isUnlocked = chIdx === 0 || CHAPTERS[chIdx - 1].lessons.every((l: any) => isCompleted(l.id));

          return (
            <View key={chapter.id} style={styles.chapter}>
              {/* Chapter Banner */}
              <View style={[styles.chapterBanner, { backgroundColor: chapter.color }]}>
                <Text style={styles.chapterEmoji}>{chapter.icon}</Text>
                <View style={styles.chapterBannerText}>
                  <Text style={styles.chapterNum}>第 {chapter.order} 章</Text>
                  <Text style={styles.chapterTitle}>{chapter.title}</Text>
                  <Text style={styles.chapterDesc}>{chapter.description}</Text>
                </View>
                {!isUnlocked && <Text style={styles.lockBadge}>🔒</Text>}
              </View>

              {/* Progress */}
              <View style={styles.chapterMeta}>
                <Text style={styles.metaText}>✅ {chCompleted}/{chapter.lessons.length} 课</Text>
                <Text style={styles.metaText}>⭐ {chapter.totalXP} XP</Text>
              </View>

              {/* Lessons */}
              {chapter.lessons.map((lesson: any, lIdx: number) => {
                const done = isCompleted(lesson.id);
                const prevDone = lIdx === 0 || isCompleted(chapter.lessons[lIdx - 1].id);
                const canAccess = isUnlocked && prevDone;

                return (
                  <TouchableOpacity
                    key={lesson.id}
                    style={[styles.lessonCard, !canAccess && styles.lessonCardLocked]}
                    onPress={() => canAccess && router.push(`/lesson/${lesson.id}`)}
                    disabled={!canAccess}
                  >
                    <View style={[styles.lessonNum, {
                      backgroundColor: done ? Colors.success : canAccess ? chapter.color : Colors.textMuted,
                    }]}>
                      <Text style={styles.lessonNumText}>
                        {done ? '✓' : `${chIdx + 1}.${lIdx + 1}`}
                      </Text>
                    </View>
                    <View style={styles.lessonContent}>
                      <Text style={[styles.lessonTitle, !canAccess && styles.muted]}>{lesson.title}</Text>
                      <Text style={styles.lessonSub}>{lesson.subtitle}</Text>
                      <View style={styles.lessonTags}>
                        {lesson.concepts.slice(0, 3).map((c: string) => (
                          <View key={c} style={[styles.tag, { borderColor: chapter.color }]}>
                            <Text style={[styles.tagText, { color: chapter.color }]}>{c}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    <View style={styles.lessonRight}>
                      <Text style={styles.xpBadge}>+{lesson.xpReward}</Text>
                      <Text style={styles.xpLabel}>XP</Text>
                      <Text style={styles.timeBadge}>⏱{lesson.estimatedMinutes}m</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: 16, gap: 20 },
  pageTitle: { color: Colors.text, fontSize: 26, fontWeight: '800' },
  pageSubtitle: { color: Colors.textSecondary, fontSize: 14, marginTop: -12 },
  chapter: { gap: 10 },
  chapterBanner: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chapterEmoji: { fontSize: 40 },
  chapterBannerText: { flex: 1 },
  chapterNum: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' },
  chapterTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 2 },
  chapterDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },
  lockBadge: { fontSize: 24 },
  chapterMeta: { flexDirection: 'row', gap: 16, paddingHorizontal: 4 },
  metaText: { color: Colors.textSecondary, fontSize: 13 },
  lessonCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  lessonCardLocked: { opacity: 0.5 },
  lessonNum: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  lessonNumText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  lessonContent: { flex: 1, gap: 4 },
  lessonTitle: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  lessonSub: { color: Colors.textSecondary, fontSize: 12 },
  muted: { color: Colors.textMuted },
  lessonTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  tag: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: { fontSize: 10, fontWeight: '600' },
  lessonRight: { alignItems: 'center', gap: 2 },
  xpBadge: { color: Colors.accent, fontSize: 16, fontWeight: '800' },
  xpLabel: { color: Colors.accent, fontSize: 10 },
  timeBadge: { color: Colors.textMuted, fontSize: 11 },
});
